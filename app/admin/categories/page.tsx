"use client";

import React, { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiBookmark,
  FiCheck,
  FiChevronRight,
  FiEdit2,
  FiFolder,
  FiImage,
  FiLayers,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTag,
  FiTrash2,
  FiUpload,
  FiX,
} from "react-icons/fi";
import { adminAxios } from "@/api/adminApi";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useBrands, useCategories } from "@/hooks/useCatalog";
import AdminProductImage from "../components/AdminProductImage";

interface CatalogItem {
  id: string;
  name: string;
  subtitle?: string;
  imageUrl?: string | null;
}

interface DeleteTarget {
  type: "category" | "brand";
  item: CatalogItem;
  path: string;
  onSuccess: () => Promise<void>;
}

interface CatalogManagerProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  items: CatalogItem[];
  path: string;
  isDark: boolean;
  isLoading: boolean;
  emptyTitle: string;
  emptyDescription: string;
  placeholder: string;
  enableImage?: boolean;
  selectedId?: string;
  onSelect?: (id: string) => void;
  onRequestDelete: (target: DeleteTarget) => void;
  refresh: () => Promise<void>;
  headerRight?: React.ReactNode;
}

function CatalogManager({
  title,
  subtitle,
  icon,
  items,
  path,
  isDark,
  isLoading,
  emptyTitle,
  emptyDescription,
  placeholder,
  enableImage = false,
  selectedId,
  onSelect,
  onRequestDelete,
  refresh,
  headerRight,
}: CatalogManagerProps) {
  const [editingId, setEditingId] = useState("");
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  function handleImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be under 2 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.onerror = () => {
      toast.error("Failed to read image file");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    const trimmedImage = imageUrl.trim();
    const payload = enableImage
      ? editingId
        ? { name: trimmed, image_url: trimmedImage || null }
        : { name: trimmed, ...(trimmedImage ? { image_url: trimmedImage } : {}) }
      : { name: trimmed };

    setBusy(true);
    try {
      if (editingId) {
        await adminAxios.patch(`${path}/${editingId}`, payload);
        toast.success(`Updated "${trimmed}"`);
      } else {
        await adminAxios.post(path, payload);
        toast.success(`Added "${trimmed}"`);
      }
      setName("");
      setImageUrl("");
      setEditingId("");
      await refresh();
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || "Update failed"
          : "Update failed"
      );
    } finally {
      setBusy(false);
    }
  }

  function handleStartEdit(item: CatalogItem) {
    setEditingId(item.id);
    setName(item.name);
    setImageUrl(item.imageUrl || "");
  }

  function handleCancelEdit() {
    setEditingId("");
    setName("");
    setImageUrl("");
  }

  return (
    <section
      className={`rounded-xl border flex flex-col overflow-hidden transition-colors ${
        isDark
          ? "bg-neutral-900 border-neutral-800 text-neutral-100"
          : "bg-white border-neutral-200 text-neutral-900 shadow-sm"
      }`}
    >
      {/* Card Header */}
      <div className="p-5 border-b border-inherit flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-brand-light/15 text-brand-light border border-brand-light/20 flex items-center justify-center flex-shrink-0">
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold tracking-tight">{title}</h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  isDark
                    ? "bg-neutral-800 text-neutral-300"
                    : "bg-neutral-100 text-neutral-700"
                }`}
              >
                {items.length}
              </span>
            </div>
            <p className="text-xs opacity-60">{subtitle}</p>
          </div>
        </div>
        {headerRight}
      </div>

      {/* Create / Rename Form */}
      <div
        className={`p-4 border-b border-inherit ${
          isDark ? "bg-neutral-950/40" : "bg-neutral-50/70"
        }`}
      >
        <form onSubmit={handleSave} className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <input
                required
                maxLength={100}
                aria-label={`${title} name`}
                placeholder={editingId ? `Rename to...` : placeholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-3.5 py-2 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-brand-light transition-colors ${
                  isDark
                    ? "bg-neutral-900 border-neutral-700 text-neutral-100 placeholder-neutral-500"
                    : "bg-white border-neutral-300 text-neutral-900 placeholder-neutral-400"
                }`}
              />
            </div>
            <button
              type="submit"
              disabled={busy || !name.trim()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold text-xs bg-brand-light hover:bg-brand-light-hover text-black transition-colors disabled:opacity-40"
            >
              {editingId ? (
                <>
                  <FiCheck className="w-3.5 h-3.5" />
                  <span>{busy ? "Saving..." : "Save"}</span>
                </>
              ) : (
                <>
                  <FiPlus className="w-3.5 h-3.5" />
                  <span>{busy ? "Adding..." : "Add"}</span>
                </>
              )}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={busy}
                className={`px-3 py-2 rounded-lg font-medium text-xs transition-colors ${
                  isDark
                    ? "bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                    : "bg-neutral-200 hover:bg-neutral-300 text-neutral-700"
                }`}
              >
                Cancel
              </button>
            )}
          </div>

          {enableImage && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[180px]">
                  <FiImage className="absolute left-3 top-2.5 text-neutral-400 w-3.5 h-3.5" />
                  <input
                    type="text"
                    aria-label="Category image URL or Cloudinary ID"
                    placeholder="Image URL or Cloudinary ID (optional)"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className={`w-full pl-8 pr-8 py-2 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-brand-light transition-colors ${
                      isDark
                        ? "bg-neutral-900 border-neutral-700 text-neutral-100 placeholder-neutral-500"
                        : "bg-white border-neutral-300 text-neutral-900 placeholder-neutral-400"
                    }`}
                  />
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      aria-label="Clear image"
                      className="absolute right-2.5 top-2 text-neutral-400 hover:text-neutral-200"
                    >
                      <FiX className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={busy}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                    isDark
                      ? "bg-neutral-900 border-neutral-700 hover:bg-neutral-800 text-neutral-200"
                      : "bg-white border-neutral-300 hover:bg-neutral-100 text-neutral-800"
                  }`}
                >
                  <FiUpload className="w-3.5 h-3.5 text-brand-light" />
                  <span>Upload Image</span>
                </button>
              </div>

              {imageUrl && (
                <div
                  className={`flex items-center gap-3 p-2 rounded-lg border ${
                    isDark
                      ? "bg-neutral-900/70 border-neutral-800"
                      : "bg-white border-neutral-200"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-inherit bg-neutral-800 flex-shrink-0">
                    <AdminProductImage
                      imageUrl={imageUrl}
                      alt={name || "Category preview"}
                      width={80}
                      height={80}
                    />
                  </div>
                  <span className="text-[11px] opacity-65 truncate flex-1">
                    Image preview ready
                  </span>
                </div>
              )}
            </div>
          )}
        </form>

        {/* Search Filter */}
        {items.length > 4 && (
          <div className="relative mt-2.5">
            <FiSearch className="absolute left-3 top-2.5 text-neutral-400 w-3.5 h-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Filter ${title.toLowerCase()}...`}
              className={`w-full pl-8 pr-8 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-brand-light transition-colors ${
                isDark
                  ? "bg-neutral-900/70 border-neutral-800 text-neutral-200 placeholder-neutral-500"
                  : "bg-white border-neutral-200 text-neutral-800 placeholder-neutral-400"
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear filter"
                className="absolute right-2.5 top-2 text-neutral-400 hover:text-neutral-200"
              >
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Items List */}
      <div className="flex-1 max-h-[460px] overflow-y-auto divide-y divide-inherit">
        {isLoading ? (
          <div className="flex items-center justify-center py-14">
            <div className="w-6 h-6 border-2 border-brand-light border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="w-10 h-10 mx-auto mb-3 rounded-lg bg-brand-light/10 text-brand-light flex items-center justify-center">
              <FiLayers className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold">
              {searchQuery ? "No matching results" : emptyTitle}
            </h3>
            <p className="text-xs opacity-60 mt-1 max-w-xs mx-auto">
              {searchQuery
                ? `No ${title.toLowerCase()} matched "${searchQuery}".`
                : emptyDescription}
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isSelected = selectedId !== undefined && selectedId === item.id;
            const isBeingEdited = editingId === item.id;

            return (
              <div
                key={item.id}
                onClick={() => onSelect && onSelect(item.id)}
                className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                  onSelect ? "cursor-pointer" : ""
                } ${
                  isSelected
                    ? isDark
                      ? "bg-brand-light/10 border-l-2 border-l-brand-light"
                      : "bg-brand-light/15 border-l-2 border-l-lime-600"
                    : isDark
                    ? "hover:bg-neutral-800/50"
                    : "hover:bg-neutral-50"
                }`}
              >
                <div className="min-w-0 flex items-center gap-3 flex-1">
                  {enableImage && (
                    <div
                      className={`w-10 h-10 rounded-full overflow-hidden border flex-shrink-0 ${
                        isDark
                          ? "border-neutral-700 bg-neutral-800"
                          : "border-neutral-200 bg-neutral-100"
                      }`}
                    >
                      <AdminProductImage
                        imageUrl={item.imageUrl || ""}
                        alt={item.name}
                        width={80}
                        height={80}
                      />
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold truncate">
                        {item.name}
                      </p>
                      {isBeingEdited && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          Editing
                        </span>
                      )}
                      {isSelected && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-brand-light/15 text-brand-light border border-brand-light/30">
                          Active
                        </span>
                      )}
                    </div>
                    {item.subtitle && (
                      <p className="text-[11px] font-mono opacity-50 truncate mt-0.5">
                        /{item.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center gap-1.5 flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStartEdit(item)}
                    title={`Edit ${item.name}`}
                    className={`p-1.5 rounded-lg border transition-colors disabled:opacity-40 ${
                      isDark
                        ? "bg-neutral-800 border-neutral-700 text-neutral-300 hover:bg-neutral-700"
                        : "bg-neutral-100 border-neutral-200 text-neutral-700 hover:bg-neutral-200"
                    }`}
                  >
                    <FiEdit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      onRequestDelete({
                        type: onSelect ? "category" : "brand",
                        item,
                        path,
                        onSuccess: refresh,
                      })
                    }
                    title={`Delete ${item.name}`}
                    className={`p-1.5 rounded-lg border transition-colors disabled:opacity-40 ${
                      isDark
                        ? "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20"
                        : "bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100"
                    }`}
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                  {onSelect && (
                    <button
                      type="button"
                      onClick={() => onSelect(item.id)}
                      title={`Manage brands for ${item.name}`}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isSelected
                          ? "text-brand-light"
                          : "opacity-40 hover:opacity-100"
                      }`}
                    >
                      <FiChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export default function CategoriesPage() {
  const router = useRouter();
  const { admin, loading, theme } = useAdminAuth();
  const isDark = theme === "dark";

  const cache = useQueryClient();
  const categories = useCategories();
  const [selected, setSelected] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!loading && !admin) {
      router.push("/admin/login");
    }
  }, [admin, loading, router]);

  const categoryList = categories.data || [];
  const slug = categoryList.some((c) => c.slug === selected)
    ? selected
    : categoryList[0]?.slug || "";
  const activeCategoryName =
    categoryList.find((c) => c.slug === slug)?.name || "";

  const brands = useBrands(slug);
  const brandList = brands.data || [];

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await adminAxios.delete(`${deleteTarget.path}/${deleteTarget.item.id}`);
      toast.success(`Deleted "${deleteTarget.item.name}"`);
      await deleteTarget.onSuccess();
      if (deleteTarget.type === "category" && deleteTarget.item.id === slug) {
        setSelected("");
      }
      setDeleteTarget(null);
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || "Delete failed"
          : "Delete failed"
      );
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleRefreshAll() {
    await Promise.all([
      cache.invalidateQueries(["categories"]),
      slug ? cache.invalidateQueries(["brands", slug]) : Promise.resolve(),
    ]);
  }

  if (loading || !admin) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-brand-light border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div
        className={`p-6 rounded-xl border transition-colors ${
          isDark
            ? "bg-neutral-900 border-neutral-800 text-white"
            : "bg-white border-neutral-200 text-neutral-900 shadow-sm"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-brand-light text-black flex items-center justify-center text-lg font-bold shadow-sm">
              <FiTag className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Catalog Management
              </h1>
              <p className="mt-0.5 text-xs opacity-60">
                Create, rename, upload images for storefront categories, and manage their associated brands
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                isDark
                  ? "bg-neutral-800/80 border-neutral-700 text-neutral-200"
                  : "bg-neutral-50 border-neutral-200 text-neutral-700"
              }`}
            >
              {categoryList.length}{" "}
              {categoryList.length === 1 ? "Category" : "Categories"}
            </span>
            {slug && (
              <span
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  isDark
                    ? "bg-neutral-800/80 border-neutral-700 text-neutral-200"
                    : "bg-neutral-50 border-neutral-200 text-neutral-700"
                }`}
              >
                {brandList.length} {brandList.length === 1 ? "Brand" : "Brands"}{" "}
                in {activeCategoryName}
              </span>
            )}
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={categories.isFetching || brands.isFetching}
              title="Refresh catalog"
              className={`p-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isDark
                  ? "bg-neutral-800 border-neutral-700 hover:bg-neutral-700 text-neutral-200"
                  : "bg-neutral-50 border-neutral-200 hover:bg-neutral-100 text-neutral-700"
              }`}
            >
              <FiRefreshCw
                className={`w-3.5 h-3.5 ${
                  categories.isFetching || brands.isFetching
                    ? "animate-spin"
                    : ""
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {(categories.isError || brands.isError) && (
        <div
          role="alert"
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-xs ${
            isDark
              ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>Could not load catalog data. Please try refreshing.</span>
          </div>
          <button
            type="button"
            onClick={handleRefreshAll}
            className="px-3 py-1.5 rounded-lg font-semibold bg-rose-500 text-white hover:bg-rose-600 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* 2-Column Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6">
          <CatalogManager
            title="Categories"
            subtitle="Click a category to manage its brands"
            icon={<FiFolder className="w-4 h-4" />}
            items={categoryList.map((c) => ({
              id: c.slug,
              name: c.name,
              subtitle: c.slug,
              imageUrl: c.image_url,
            }))}
            path="/categories"
            isDark={isDark}
            isLoading={categories.isLoading}
            emptyTitle="No Categories Yet"
            emptyDescription="Add your first product category above to organize your catalog."
            placeholder="New category name (e.g. Electronics)"
            enableImage
            selectedId={slug}
            onSelect={(id) => setSelected(id)}
            onRequestDelete={setDeleteTarget}
            refresh={async () => {
              await cache.invalidateQueries(["categories"]);
            }}
          />
        </div>

        <div className="lg:col-span-6">
          {slug ? (
            <CatalogManager
              key={slug}
              title="Brands"
              subtitle={`Managing brands for ${activeCategoryName}`}
              icon={<FiBookmark className="w-4 h-4" />}
              items={brandList}
              path={`/categories/${slug}/brands`}
              isDark={isDark}
              isLoading={brands.isLoading}
              emptyTitle={`No Brands in ${activeCategoryName}`}
              emptyDescription="Add a brand above so products in this category can be tagged and filtered."
              placeholder={`New brand in ${activeCategoryName}...`}
              onRequestDelete={setDeleteTarget}
              refresh={async () => {
                await cache.invalidateQueries(["brands", slug]);
              }}
              headerRight={
                <select
                  aria-label="Manage brands for category"
                  value={slug}
                  onChange={(e) => setSelected(e.target.value)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-light transition-colors ${
                    isDark
                      ? "bg-neutral-800 border-neutral-700 text-neutral-100"
                      : "bg-neutral-50 border-neutral-300 text-neutral-900"
                  }`}
                >
                  {categoryList.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              }
            />
          ) : (
            <div
              className={`rounded-xl border p-12 text-center transition-colors ${
                isDark
                  ? "bg-neutral-900 border-neutral-800 text-neutral-300"
                  : "bg-white border-neutral-200 text-neutral-700 shadow-sm"
              }`}
            >
              <div className="w-10 h-10 mx-auto mb-3 rounded-lg bg-brand-light/10 text-brand-light flex items-center justify-center">
                <FiBookmark className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold">Select or Create a Category</h3>
              <p className="text-xs opacity-60 mt-1 max-w-xs mx-auto">
                Create a category on the left to start adding and managing brands for it.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            className={`w-full max-w-md p-6 rounded-2xl border shadow-2xl transition-all duration-200 ${
              isDark
                ? "bg-neutral-900 border-neutral-800 text-neutral-100"
                : "bg-white border-neutral-200 text-neutral-900"
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center mb-3">
                <FiAlertTriangle className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className={`p-2 rounded-lg transition-colors ${
                  isDark
                    ? "hover:bg-neutral-800 text-neutral-400"
                    : "hover:bg-neutral-100 text-neutral-500"
                }`}
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-base font-bold tracking-tight">
              Delete{" "}
              {deleteTarget.type === "category" ? "Category" : "Brand"}
            </h3>
            <p className="text-xs opacity-70 mt-2 leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-rose-400">
                &quot;{deleteTarget.item.name}&quot;
              </span>
              ?{" "}
              {deleteTarget.type === "category"
                ? "Products using this category may become uncategorized."
                : "This action cannot be undone."}
            </p>

            <div className="pt-5 flex items-center justify-end gap-2.5 border-t border-inherit mt-5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className={`px-4 py-2 rounded-lg font-medium text-xs transition-colors ${
                  isDark
                    ? "bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                    : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg font-semibold text-xs bg-rose-600 hover:bg-rose-500 text-white transition-colors disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
