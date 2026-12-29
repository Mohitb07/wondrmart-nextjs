import { BASE_URL } from "@/api";
import axios from "axios";

export type AssistantHistoryItem = {
  role: "user" | "assistant";
  content: string;
};

export type AssistantProductCard = {
  product_id: string;
  name: string;
  price: string;
  image_url: string;
  categorySlug: string | null;
  brandId: string | null;
};

export type AssistantChatResponse = {
  reply: string;
  products: AssistantProductCard[];
  usedTools: string[];
};

export const askShoppingAssistant = async ({
  message,
  history,
  currentProductId,
}: {
  message: string;
  history: AssistantHistoryItem[];
  currentProductId?: string | null;
}): Promise<AssistantChatResponse> => {
  const res = await axios.post<AssistantChatResponse>(
    `${BASE_URL}/assistant/chat`,
    {
      message,
      history,
      ...(currentProductId ? { currentProductId } : {}),
    }
  );
  return res.data;
};

function parseSseBlock(block: string): { event: string; data: any } | null {
  const lines = block.split("\n");
  let event = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("event:")) {
      event = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trim());
    }
  }

  if (dataLines.length === 0) return null;
  try {
    return { event, data: JSON.parse(dataLines.join("\n")) };
  } catch {
    return null;
  }
}

export const streamShoppingAssistant = async ({
  message,
  history,
  currentProductId,
  signal,
  onStatus,
  onToken,
  onDone,
}: {
  message: string;
  history: AssistantHistoryItem[];
  currentProductId?: string | null;
  signal?: AbortSignal;
  onStatus?: (label: string) => void;
  onToken?: (text: string) => void;
  onDone?: (result: AssistantChatResponse) => void;
}): Promise<void> => {
  const res = await fetch(`${BASE_URL}/assistant/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      message,
      history,
      ...(currentProductId ? { currentProductId } : {}),
    }),
    signal,
  });

  if (!res.ok) {
    let errorMessage =
      res.status === 503
        ? "The shopping assistant is currently unavailable."
        : res.status === 429
        ? "Too many messages right now. Please wait a minute and try again."
        : "Sorry, something went wrong. Please try again.";
    try {
      const json = await res.json();
      if (typeof json?.message === "string" && json.message.trim()) {
        errorMessage = json.message;
      }
    } catch {
      // Keep default friendly message.
    }
    throw new Error(errorMessage);
  }

  if (!res.body) {
    throw new Error("Streaming response is unavailable in this browser.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let completed = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() || "";

    for (const block of blocks) {
      const parsed = parseSseBlock(block);
      if (!parsed) continue;

      if (parsed.event === "status" && typeof parsed.data?.label === "string") {
        onStatus?.(parsed.data.label);
      } else if (parsed.event === "token" && typeof parsed.data?.text === "string") {
        onToken?.(parsed.data.text);
      } else if (parsed.event === "done") {
        completed = true;
        onDone?.({
          reply: parsed.data?.reply || "",
          products: Array.isArray(parsed.data?.products) ? parsed.data.products : [],
          usedTools: Array.isArray(parsed.data?.usedTools) ? parsed.data.usedTools : [],
        });
      } else if (parsed.event === "error") {
        throw new Error(
          typeof parsed.data?.message === "string"
            ? parsed.data.message
            : "Unable to generate a response right now."
        );
      }
    }
  }

  if (buffer.trim()) {
    const parsed = parseSseBlock(buffer.replace(/\r\n/g, "\n"));
    if (parsed?.event === "done") {
      completed = true;
      onDone?.({
        reply: parsed.data?.reply || "",
        products: Array.isArray(parsed.data?.products) ? parsed.data.products : [],
        usedTools: Array.isArray(parsed.data?.usedTools) ? parsed.data.usedTools : [],
      });
    } else if (parsed?.event === "error") {
      throw new Error(
        typeof parsed.data?.message === "string"
          ? parsed.data.message
          : "Unable to generate a response right now."
      );
    }
  }

  if (!completed && !signal?.aborted) {
    throw new Error("Connection closed before the response finished.");
  }
};
