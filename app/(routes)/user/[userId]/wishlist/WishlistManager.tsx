"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdvancedImage } from "@cloudinary/react";
import {
  Button, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader,
  Pagination, Spinner, Tooltip,
} from "@nextui-org/react";
import { FiEdit2, FiHeart, FiPlus, FiTrash2, FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import {
  createWishlist, deleteWishlist, renameWishlist, setWishlistMembership,
  Wishlist, wishlistErrorMessage,
} from "@/actions/wishlist";
import { useWishlistAccount, useWishlistMutation, useWishlistProducts, useWishlists } from "@/hooks/useWishlist";
import { formatPrice } from "@/lib/format";
import { cloudinaryImage } from "@/services/cloudinary";

type ListAction =
  | { type: "create" }
  | { type: "rename" | "delete"; list: Wishlist };

export default function WishlistManager() {
  const { customerId, loading } = useWishlistAccount();
  const { userId } = useParams<{ userId: string }>();

  if (loading) return <Spinner label="Loading your account" />;
  if (!customerId) return null;
  if (userId !== customerId) {
    return <Link className="text-brand underline" href={`/user/${encodeURIComponent(customerId)}/wishlist`}>
      Go to your wishlists
    </Link>;
  }
  return <WishlistLists key={customerId} />;
}

function WishlistLists() {
  const lists = useWishlists();
  const [action, setAction] = useState<ListAction | null>(null);
  const count = lists.data?.length ?? 0;

  return (
    <section aria-label="Wishlists" className="space-y-5">
      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 border-b border-zinc-800 pb-4">
        {lists.isSuccess && (
          <p className="mr-auto text-sm text-zinc-400">{count} {count === 1 ? "wishlist" : "wishlists"}</p>
        )}
        <Button color="primary" radius="sm" startContent={<FiPlus />} onPress={() => setAction({ type: "create" })}>
          New wishlist
        </Button>
      </div>

      {lists.isLoading ? (
        <Spinner label="Loading wishlists" />
      ) : lists.isError ? (
        <WishlistLoadError message="Couldn't load your wishlists." onRetry={() => void lists.refetch()} />
      ) : count ? (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          {lists.data?.map((list) => (
            <WishlistSection
              key={list.wishlist_id}
              list={list}
              onRename={() => setAction({ type: "rename", list })}
              onDelete={() => setAction({ type: "delete", list })}
            />
          ))}
        </div>
      ) : (
        <EmptyWishlist title="No wishlists yet" />
      )}

      {action && (
        <ListDialog
          action={action}
          onClose={() => setAction(null)}
        />
      )}
    </section>
  );
}

function WishlistSection({
  list, onRename, onDelete,
}: {
  list: Wishlist;
  onRename: () => void;
  onDelete: () => void;
}) {
  const titleId = useId();
  const count = list._count.items;

  return (
    <section aria-labelledby={titleId} className="min-w-0 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
      <header className="flex items-start gap-3 border-b border-zinc-800 bg-zinc-900 px-3 py-3 sm:px-4">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand/10 text-brand">
          <FiHeart aria-hidden="true" size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="break-words text-base font-semibold text-white">{list.name}</h2>
          <p className="text-xs text-zinc-400">{count} {count === 1 ? "product" : "products"}</p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Tooltip content="Rename wishlist">
            <Button isIconOnly size="sm" variant="light" aria-label={`Rename ${list.name}`} onPress={onRename}>
              <FiEdit2 />
            </Button>
          </Tooltip>
          <Tooltip content="Delete wishlist">
            <Button isIconOnly size="sm" variant="light" color="danger" aria-label={`Delete ${list.name}`} onPress={onDelete}>
              <FiTrash2 />
            </Button>
          </Tooltip>
        </div>
      </header>
      <div className="px-3 sm:px-4">
        <WishlistItems list={list} />
      </div>
    </section>
  );
}

function WishlistItems({ list }: { list: Wishlist }) {
  const [page, setPage] = useState(1);
  const products = useWishlistProducts(list.wishlist_id, page);
  const { data } = products;
  const totalPages = data ? Math.max(1, Math.ceil(data.count / data.limit)) : page;
  const remove = useWishlistMutation((productId: string) =>
    setWishlistMembership(list.wishlist_id, productId, false)
  );

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  if (products.isLoading || page > totalPages) {
    return <div className="flex justify-center py-6"><Spinner size="sm" label="Loading saved products" /></div>;
  }
  if (products.isError) {
    return <div className="py-4"><WishlistLoadError message="Couldn't load saved products." onRetry={() => void products.refetch()} /></div>;
  }
  if (!data?.items.length) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 py-4">
        <p className="text-sm text-zinc-400">No saved products</p>
        <Button as={Link} href="/products" size="sm" radius="sm" color="primary" variant="light">Browse products</Button>
      </div>
    );
  }

  return (
    <>
      <ul className="divide-y divide-zinc-800">
        {data.items.map(({ product }) => (
          <li key={product.product_id} className="flex items-center gap-3 py-3 sm:gap-4">
            <Link
              href={`/product/${encodeURIComponent(product.product_id)}`}
              className="group flex min-w-0 flex-1 items-center gap-3 sm:gap-4"
            >
              <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-md bg-white">
                <AdvancedImage
                  cldImg={cloudinaryImage({ imageUrl: product.image_url, width: 56, height: 56 })}
                  alt=""
                />
              </div>
              <div className="min-w-0">
                <h3 className="break-words text-sm font-semibold text-white group-hover:text-brand">{product.name}</h3>
                <p className="mt-1 text-sm text-zinc-400">{formatPrice(Number(product.price))}</p>
              </div>
            </Link>
            <Tooltip content="Remove from wishlist">
              <Button
                isIconOnly
                variant="light"
                className="shrink-0"
                aria-label={`Remove ${product.name} from ${list.name}`}
                isLoading={remove.isLoading && remove.variables === product.product_id}
                isDisabled={remove.isLoading}
                onPress={() => remove.mutate(product.product_id, {
                  onError: (error) => toast.error(wishlistErrorMessage(error, "Couldn't remove this product.")),
                  onSuccess: () => toast.success("Removed from wishlist"),
                })}
              >
                <FiX size={19} />
              </Button>
            </Tooltip>
          </li>
        ))}
      </ul>
      {totalPages > 1 && (
        <div className="flex justify-center border-t border-zinc-800 py-3">
          <Pagination
            aria-label={`Pages for ${list.name}`}
            size="sm"
            showControls
            siblings={0}
            boundaries={0}
            total={totalPages}
            page={page}
            onChange={setPage}
          />
        </div>
      )}
    </>
  );
}

function ListDialog({
  action, onClose,
}: {
  action: ListAction;
  onClose: () => void;
}) {
  const [name, setName] = useState(action.type === "rename" ? action.list.name : "");
  const [error, setError] = useState("");
  const mutation = useWishlistMutation(async (newName: string) => {
    switch (action.type) {
      case "create": return createWishlist(newName);
      case "rename": return renameWishlist(action.list.wishlist_id, newName);
      case "delete": return deleteWishlist(action.list.wishlist_id);
    }
  });
  const deleting = action.type === "delete";
  const title = deleting ? "Delete wishlist" : action.type === "rename" ? "Rename wishlist" : "New wishlist";

  async function submit() {
    if (mutation.isLoading || (!deleting && !name.trim())) return;
    setError("");
    try {
      await mutation.mutateAsync(name.trim());
      onClose();
    } catch (error) {
      setError(wishlistErrorMessage(error, "Couldn't update your wishlist. Try again."));
    }
  }

  return (
    <Modal
      isOpen
      isDismissable={!mutation.isLoading}
      isKeyboardDismissDisabled={mutation.isLoading}
      hideCloseButton={mutation.isLoading}
      onClose={onClose}
      classNames={{ base: "rounded-lg" }}
    >
      <ModalContent>
        <form onSubmit={(event) => { event.preventDefault(); void submit(); }}>
          <ModalHeader>{title}</ModalHeader>
          <ModalBody>
            {deleting ? (
              <p className="break-words text-sm">Delete <strong>{action.list.name}</strong> and all products saved to this list?</p>
            ) : (
              <Input
                autoFocus
                label="Wishlist name"
                maxLength={100}
                value={name}
                onValueChange={setName}
                isDisabled={mutation.isLoading}
              />
            )}
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="light" isDisabled={mutation.isLoading} onPress={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              color={deleting ? "danger" : "primary"}
              isDisabled={!deleting && !name.trim()}
              isLoading={mutation.isLoading}
            >
              {deleting ? "Delete" : action.type === "rename" ? "Save" : "Create"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}

function WishlistLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="alert">{message}</p>
      <Button size="sm" variant="bordered" onPress={onRetry}>Retry</Button>
    </div>
  );
}

function EmptyWishlist({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center gap-3 border-y border-zinc-800 py-12 text-center">
      <FiHeart aria-hidden="true" className="text-zinc-400" size={26} />
      <h2 className="text-lg font-semibold">{title}</h2>
      <Button as={Link} href="/products" color="primary" variant="flat">Browse products</Button>
    </div>
  );
}
