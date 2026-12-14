"use client";

import { useState } from "react";
import { Button, Input, Modal, ModalBody, ModalContent, ModalHeader, Spinner, Tooltip } from "@nextui-org/react";
import { FiCheck, FiHeart, FiPlus } from "react-icons/fi";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  createWishlist,
  saveToDefaultWishlist,
  setWishlistMembership,
  wishlistErrorMessage,
} from "@/actions/wishlist";
import { useWishlistAccount, useWishlistMutation, useWishlists, useWishlistStatus } from "@/hooks/useWishlist";

type Product = { productId: string; productName: string };

export function WishlistButton({
  productId,
  productName,
  saved,
  className,
}: Product & { saved: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const { customerId, loading } = useWishlistAccount();
  const router = useRouter();
  const label = saved ? "Manage wishlists" : "Save to wishlist";

  return (
    <>
      <Tooltip content={label}>
        <Button
          type="button"
          isIconOnly
          isDisabled={loading}
          aria-label={`${label}: ${productName}`}
          aria-haspopup="dialog"
          className={`h-10 w-10 min-w-10 shrink-0 rounded-lg border border-zinc-200 bg-white text-zinc-800 hover:text-rose-600 ${className ?? ""}`}
          onPress={() => {
            if (customerId) {
              setOpen(true);
              return;
            }
            const { pathname, search, hash } = window.location;
            const params = new URLSearchParams({ next: pathname + search + hash });
            router.push(`/auth/signin?${params}`);
          }}
        >
          <FiHeart className={saved ? "fill-rose-600 text-rose-600" : ""} size={19} />
        </Button>
      </Tooltip>
      {open && customerId && (
        <WishlistPicker
          key={customerId}
          productId={productId}
          productName={productName}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function ProductWishlistButton(props: Product) {
  const { data } = useWishlistStatus([props.productId]);
  return <WishlistButton {...props} saved={!!data?.[props.productId]?.length} />;
}

type SaveAction =
  | { type: "default" }
  | { type: "create"; name: string }
  | { type: "membership"; id: string; saved: boolean };

function WishlistPicker({ productId, productName, onClose }: Product & { onClose: () => void }) {
  const lists = useWishlists();
  const status = useWishlistStatus([productId]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const mutation = useWishlistMutation(async (action: SaveAction) => {
    switch (action.type) {
      case "default":
        await saveToDefaultWishlist(productId);
        break;
      case "create":
        await createWishlist(action.name, productId);
        break;
      case "membership":
        await setWishlistMembership(action.id, productId, action.saved);
    }
  });
  const membership = status.data?.[productId] ?? [];
  const busy = mutation.isLoading;

  async function save(action: SaveAction) {
    setError("");
    try {
      await mutation.mutateAsync(action);
      if (action.type === "create") setName("");
      toast.success(action.type === "membership" && !action.saved
        ? "Removed from wishlist"
        : "Saved to wishlist");
    } catch (error) {
      setError(wishlistErrorMessage(error, "Couldn't update your wishlist. Try again."));
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      isDismissable={!busy}
      isKeyboardDismissDisabled={busy}
      hideCloseButton={busy}
      scrollBehavior="inside"
      classNames={{ base: "rounded-lg" }}
    >
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <span>Save to wishlist</span>
          <span className="break-words text-sm font-normal text-default-500">{productName}</span>
        </ModalHeader>
        <ModalBody className="pb-6">
          {lists.isLoading || status.isLoading ? (
            <Spinner label="Loading wishlists" />
          ) : lists.isError || status.isError ? (
            <div className="flex flex-wrap items-center gap-3">
              <p role="alert">Couldn&apos;t load your wishlists.</p>
              <Button size="sm" onPress={() => { void lists.refetch(); void status.refetch(); }}>
                Retry
              </Button>
            </div>
          ) : (
            <>
              <ul className="space-y-2">
                {!lists.data?.some((list) => list.name === "My Wishlist") && (
                  <li>
                    <Button
                      fullWidth
                      variant="flat"
                      isDisabled={busy}
                      className="justify-start"
                      startContent={<FiHeart />}
                      onPress={() => void save({ type: "default" })}
                    >
                      My Wishlist
                    </Button>
                  </li>
                )}
                {lists.data?.map((list) => {
                  const saved = membership.includes(list.wishlist_id);
                  return (
                    <li key={list.wishlist_id}>
                      <Button
                        fullWidth
                        variant="flat"
                        color={saved ? "primary" : "default"}
                        isDisabled={busy}
                        aria-pressed={saved}
                        className="justify-start"
                        startContent={saved ? <FiCheck className="shrink-0" /> : <FiHeart className="shrink-0" />}
                        onPress={() => void save({ type: "membership", id: list.wishlist_id, saved: !saved })}
                      >
                        <span className="min-w-0 truncate">{list.name}</span>
                      </Button>
                    </li>
                  );
                })}
              </ul>
              <form
                className="flex flex-wrap items-end gap-2 border-t border-default-200 pt-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (name.trim() && !busy) void save({ type: "create", name: name.trim() });
                }}
              >
                <Input
                  label="New wishlist name"
                  value={name}
                  onValueChange={setName}
                  maxLength={100}
                  isDisabled={busy}
                  className="flex-1 min-w-[9rem]"
                />
                <Button type="submit" color="primary" isDisabled={busy || !name.trim()} startContent={<FiPlus />}>
                  Create &amp; save
                </Button>
              </form>
              {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            </>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
