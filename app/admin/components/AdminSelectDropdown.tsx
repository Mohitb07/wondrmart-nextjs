"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiCheck, FiChevronDown, FiSearch, FiX } from "react-icons/fi";

export interface DropdownOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface AdminSelectDropdownProps {
  label: string;
  value: string;
  options: DropdownOption[];
  placeholder: string;
  emptyOptionLabel: string;
  onChange: (value: string) => void;
  isDark: boolean;
  disabled?: boolean;
  isLoading?: boolean;
  helperText?: string;
  errorText?: string;
  icon?: React.ReactNode;
}

export default function AdminSelectDropdown({
  label,
  value,
  options,
  placeholder,
  emptyOptionLabel,
  onChange,
  isDark,
  disabled = false,
  isLoading = false,
  helperText,
  errorText,
  icon,
}: AdminSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q)
    );
  }, [options, search]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (disabled) {
      setIsOpen(false);
    }
  }, [disabled]);

  function handleSelect(nextValue: string) {
    onChange(nextValue);
    setIsOpen(false);
    setSearch("");
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-semibold uppercase tracking-wider mb-1 opacity-70">
        {label}
      </label>

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          if (disabled) return;
          setIsOpen((prev) => !prev);
          setSearch("");
        }}
        className={`w-full px-3.5 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 text-left transition-all ${
          disabled
            ? isDark
              ? "bg-neutral-900/60 border-neutral-800 text-neutral-500 cursor-not-allowed"
              : "bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed"
            : isOpen
            ? isDark
              ? "bg-neutral-800 border-brand-light ring-1 ring-brand-light text-neutral-100"
              : "bg-white border-lime-600 ring-1 ring-brand-light text-neutral-900"
            : isDark
            ? "bg-neutral-800 border-neutral-700 hover:border-neutral-600 text-neutral-100"
            : "bg-neutral-50 border-neutral-300 hover:border-neutral-400 text-neutral-900"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {icon && (
            <span
              className={`flex-shrink-0 ${
                selectedOption ? "text-brand-light" : "opacity-50"
              }`}
            >
              {icon}
            </span>
          )}
          <span
            className={`truncate ${
              selectedOption ? "font-medium" : "opacity-60"
            }`}
          >
            {isLoading
              ? "Loading..."
              : selectedOption
              ? selectedOption.label
              : placeholder}
          </span>
        </span>

        <span className="flex items-center gap-1 flex-shrink-0">
          {isLoading ? (
            <span className="w-3.5 h-3.5 border-2 border-brand-light border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              {value && !disabled && (
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={`Clear ${label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSelect("");
                    }
                  }}
                  className={`p-0.5 rounded hover:bg-neutral-700/40 ${
                    isDark
                      ? "text-neutral-400 hover:text-white"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  <FiX className="w-3 h-3" />
                </span>
              )}
              <FiChevronDown
                className={`w-3.5 h-3.5 opacity-60 transition-transform duration-150 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </>
          )}
        </span>
      </button>

      {/* Helper / Error Text */}
      {errorText ? (
        <p className="mt-1 text-[11px] text-rose-400">{errorText}</p>
      ) : helperText ? (
        <p className="mt-1 text-[11px] opacity-55">{helperText}</p>
      ) : null}

      {/* Popover Menu */}
      {isOpen && (
        <div
          role="listbox"
          className={`absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl border shadow-2xl overflow-hidden ${
            isDark
              ? "bg-neutral-900 border-neutral-700 text-neutral-100"
              : "bg-white border-neutral-200 text-neutral-900"
          }`}
        >
          {/* Search Bar */}
          {options.length > 4 && (
            <div
              className={`p-2 border-b ${
                isDark ? "border-neutral-800" : "border-neutral-100"
              }`}
            >
              <div className="relative">
                <FiSearch className="absolute left-2.5 top-2 text-neutral-400 w-3.5 h-3.5" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${label.toLowerCase()}...`}
                  className={`w-full pl-8 pr-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-brand-light ${
                    isDark
                      ? "bg-neutral-800 border-neutral-700 text-neutral-100 placeholder-neutral-500"
                      : "bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400"
                  }`}
                />
              </div>
            </div>
          )}

          {/* Options */}
          <div className="max-h-52 overflow-y-auto p-1.5 space-y-0.5">
            {/* Unselected / Clear option */}
            <button
              type="button"
              role="option"
              aria-selected={!value}
              onClick={() => handleSelect("")}
              className={`w-full px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                !value
                  ? isDark
                    ? "bg-brand-light/15 text-brand-light font-semibold"
                    : "bg-lime-50 text-lime-800 font-semibold"
                  : isDark
                  ? "text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              }`}
            >
              <span>{emptyOptionLabel}</span>
              {!value && <FiCheck className="w-3.5 h-3.5 flex-shrink-0" />}
            </button>

            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs opacity-55">
                {options.length === 0
                  ? "No options available"
                  : `No results for "${search}"`}
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 text-left transition-colors ${
                      isSelected
                        ? isDark
                          ? "bg-brand-light/15 text-brand-light font-semibold"
                          : "bg-lime-50 text-lime-800 font-semibold"
                        : isDark
                        ? "text-neutral-200 hover:bg-neutral-800"
                        : "text-neutral-800 hover:bg-neutral-100"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    <span className="flex items-center gap-1.5 flex-shrink-0">
                      {opt.sublabel && (
                        <span className="text-[10px] font-mono opacity-45">
                          {opt.sublabel}
                        </span>
                      )}
                      {isSelected && <FiCheck className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
