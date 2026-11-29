"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Plus, RefreshCw, Search, X } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type {
  BrandDto,
  CategoryDto,
  CreateBrandDto,
  CreateCategoryDto,
  PaginationResponse,
  ProductDto,
  UpsertProductDto,
  UserDirectoryDto,
} from "@/types/api";

type AdminTab = "users" | "catalog" | "admins";

const PAGE_SIZE = 10;

function AdminDashboardContent() {
  const { locale, t } = useLanguage();
  const { session } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>("users");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Users Directory state
  const [users, setUsers] = useState<UserDirectoryDto[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [userSearch, setUserSearch] = useState<string>("");

  // Catalog Management state
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [brands, setBrands] = useState<BrandDto[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  // Product Upsert Form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("950");
  const [prodStock, setProdStock] = useState("15");
  const [prodCategoryId, setProdCategoryId] = useState<string>("");
  const [prodBrandId, setProdBrandId] = useState<string>("");
  const [prodImageUrl, setProdImageUrl] = useState("");
  const [savingProduct, setSavingProduct] = useState(false);

  // Quick Category & Brand add
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newBrandName, setNewBrandName] = useState("");

  // Register Admin state
  const [admFirstName, setAdmFirstName] = useState("");
  const [admLastName, setAdmLastName] = useState("");
  const [admDisplayName, setAdmDisplayName] = useState("");
  const [admEmail, setAdmEmail] = useState("");
  const [admPhone, setAdmPhone] = useState("");
  const [admPassword, setAdmPassword] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadUsers = useCallback(
    async (page: number) => {
      setUsersLoading(true);
      setUsersError(null);
      try {
        const data = await apiClient.get<UserDirectoryDto[]>(
          `/admin/users-directory?pageNumber=${page}&pageSize=${PAGE_SIZE}`,
          { auth: true, forceRefresh: true }
        );
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        setUsersError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
      } finally {
        setUsersLoading(false);
      }
    },
    [t.workshops.apiOfflineSubtitle]
  );

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const [prodRes, catsRes, brandsRes] = await Promise.all([
        apiClient.get<PaginationResponse<ProductDto>>("/products?pageIndex=1&pageSize=50", {
          auth: true,
          forceRefresh: true,
        }),
        apiClient.get<CategoryDto[]>("/categories", { auth: false, forceRefresh: true }),
        apiClient.get<BrandDto[]>("/brands", { auth: false, forceRefresh: true }),
      ]);
      const catList = Array.isArray(catsRes) ? catsRes : [];
      const brandList = Array.isArray(brandsRes) ? brandsRes : [];
      setProducts(Array.isArray(prodRes?.data) ? prodRes.data : []);
      setCategories(catList);
      setBrands(brandList);
      if (catList.length > 0) setProdCategoryId((prev) => prev || String(catList[0].id));
      if (brandList.length > 0) setProdBrandId((prev) => prev || String(brandList[0].id));
    } catch (err) {
      setCatalogError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    } finally {
      setCatalogLoading(false);
    }
  }, [t.workshops.apiOfflineSubtitle]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadUsers(pageNumber);
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadUsers, pageNumber]);

  useEffect(() => {
    if (activeTab === "catalog" && products.length === 0 && !catalogLoading) {
      const id = window.setTimeout(() => {
        void loadCatalog();
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, [activeTab, products.length, catalogLoading, loadCatalog]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      const roleOk =
        roleFilter === "ALL" || u.role.toLowerCase() === roleFilter.toLowerCase();
      const textOk =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.businessName ?? "").toLowerCase().includes(q);
      return roleOk && textOk;
    });
  }, [users, roleFilter, userSearch]);

  function openNewProductForm() {
    setEditingProductId(null);
    setProdName("");
    setProdDesc("");
    setProdPrice("950");
    setProdStock("15");
    setProdImageUrl("");
    if (categories[0]) setProdCategoryId(String(categories[0].id));
    if (brands[0]) setProdBrandId(String(brands[0].id));
    setShowProductForm(true);
  }

  function openEditProductForm(product: ProductDto) {
    setEditingProductId(product.id);
    setProdName(product.name);
    setProdDesc(product.description ?? "");
    setProdPrice(String(product.price));
    setProdStock(String(product.stockCount));
    const matchedCat = categories.find((c) => c.name === product.categoryName);
    const matchedBrand = brands.find((b) => b.name === product.brandName);
    if (matchedCat) setProdCategoryId(String(matchedCat.id));
    if (matchedBrand) setProdBrandId(String(matchedBrand.id));
    setProdImageUrl(product.productImages?.[0] ?? "");
    setShowProductForm(true);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (savingProduct) return;

    setSavingProduct(true);
    setCatalogError(null);
    try {
      const payload: UpsertProductDto = {
        name: prodName.trim(),
        description: prodDesc.trim() || undefined,
        price: Number(prodPrice) || 0,
        stockCount: Number(prodStock) || 0,
        categoryId: Number(prodCategoryId),
        brandId: Number(prodBrandId),
        imageUrls: prodImageUrl.trim() ? [prodImageUrl.trim()] : [],
      };

      if (editingProductId) {
        await apiClient.put(`/products/${encodeURIComponent(editingProductId)}`, payload, {
          auth: true,
        });
      } else {
        await apiClient.post("/products", payload, { auth: true });
      }

      setShowProductForm(false);
      setEditingProductId(null);
      showToast(t.portals.admin.productSavedToast);
      await loadCatalog();
    } catch (err) {
      setCatalogError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleDeleteProduct(productId: string) {
    setCatalogError(null);
    try {
      await apiClient.delete(`/products/${encodeURIComponent(productId)}`, { auth: true });
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showToast(t.portals.admin.productDeletedToast);
    } catch (err) {
      setCatalogError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      const payload: CreateCategoryDto = { name: newCategoryName.trim() };
      await apiClient.post("/categories", payload, { auth: true });
      setNewCategoryName("");
      showToast(t.portals.admin.productSavedToast);
      await loadCatalog();
    } catch (err) {
      setCatalogError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    }
  }

  async function handleAddBrand(e: React.FormEvent) {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    try {
      const payload: CreateBrandDto = { name: newBrandName.trim() };
      await apiClient.post("/brands", payload, { auth: true });
      setNewBrandName("");
      showToast(t.portals.admin.productSavedToast);
      await loadCatalog();
    } catch (err) {
      setCatalogError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    }
  }

  async function handleCreateAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (creatingAdmin) return;
    setCreatingAdmin(true);
    setAdminError(null);
    try {
      await apiClient.post(
        "/account/register-admin",
        {
          firstName: admFirstName.trim(),
          lastName: admLastName.trim(),
          displayName:
            admDisplayName.trim() || `${admFirstName.trim()} ${admLastName.trim()}`.trim(),
          email: admEmail.trim(),
          phoneNumber: admPhone.trim(),
          password: admPassword,
          role: "Admin",
        },
        { auth: true }
      );
      setAdmFirstName("");
      setAdmLastName("");
      setAdmDisplayName("");
      setAdmEmail("");
      setAdmPhone("");
      setAdmPassword("");
      showToast(t.portals.admin.adminCreatedToast);
      await loadUsers(1);
      setPageNumber(1);
    } catch (err) {
      setAdminError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    } finally {
      setCreatingAdmin(false);
    }
  }

  return (
    <div
      className="min-h-[calc(100vh-76px)]"
      style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
    >
      <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-[-0.02em] text-[#FEFEFE]">
              {t.portals.admin.title}
            </h1>
            <p className="text-sm text-[#9E9EA8]">
              {session?.displayName ? `${session.displayName} · ` : ""}
              {t.portals.admin.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (activeTab === "users") void loadUsers(pageNumber);
              if (activeTab === "catalog") void loadCatalog();
            }}
            className="pressable inline-flex items-center gap-2 self-start rounded-[8px] border border-white/15 px-4 py-2 text-xs font-semibold text-[#FEFEFE] hover:border-white/40 cursor-pointer sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{t.portals.refreshBtn}</span>
          </button>
        </div>

        {/* Tabs */}
        <div
          className="inline-flex rounded-[8px] border border-white/12 p-1"
          style={{ backgroundColor: "#141418" }}
        >
          {(
            [
              { id: "users", label: t.portals.admin.tabUsers },
              { id: "catalog", label: t.portals.admin.tabCatalog },
              { id: "admins", label: t.portals.admin.tabAdmins },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="pressable rounded-[6px] px-4 py-2 text-xs font-bold cursor-pointer"
              style={
                activeTab === tab.id
                  ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                  : { color: "#9E9EA8" }
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Users Directory */}
        {activeTab === "users" && (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#9E9EA8]"
                  strokeWidth={1.75}
                />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder={t.portals.admin.searchUsersPlaceholder}
                  className="w-full rounded-[8px] border border-white/12 pe-9 ps-10 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/60 focus:border-white/40 focus:outline-none"
                  style={{ backgroundColor: "#141418" }}
                />
                {userSearch && (
                  <button
                    type="button"
                    onClick={() => setUserSearch("")}
                    aria-label="Clear"
                    className="absolute top-1/2 end-3 -translate-y-1/2 text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {["ALL", "Admin", "Mechanic", "Merchant", "User"].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleFilter(role)}
                    className="pressable rounded-[6px] border px-3 py-2 text-xs font-semibold cursor-pointer"
                    style={
                      roleFilter === role
                        ? { backgroundColor: "#FEFEFE", borderColor: "#FEFEFE", color: "#0B0B0D" }
                        : { borderColor: "rgba(255,255,255,0.12)", color: "#9E9EA8" }
                    }
                  >
                    {role === "ALL" ? t.portals.admin.allRoles : role}
                  </button>
                ))}
              </div>
            </div>

            {usersError && (
              <div className="flex items-center gap-2 rounded-[10px] border border-[#D91C24]/40 bg-[#B51219]/15 px-4 py-3 text-xs text-[#FEFEFE]">
                <AlertCircle className="h-4 w-4 text-[#FF6B6B]" strokeWidth={1.75} />
                <span>{usersError}</span>
              </div>
            )}

            <div
              className="overflow-x-auto rounded-[12px] border border-white/10"
              style={{ backgroundColor: "#141418" }}
            >
              {usersLoading ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-11 rounded-[8px] skeleton-shimmer" />
                  ))}
                </div>
              ) : filteredUsers.length === 0 ? (
                <p className="px-6 py-12 text-center text-sm text-[#9E9EA8]">
                  {t.portals.admin.emptyUsers}
                </p>
              ) : (
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[#9E9EA8]">
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.colUser}</th>
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.colContact}</th>
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.colRole}</th>
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.colBusiness}</th>
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.colStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredUsers.map((u) => (
                      <tr key={u.accountId} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3.5 font-semibold text-[#FEFEFE]">{u.fullName}</td>
                        <td className="px-4 py-3.5 text-[#9E9EA8]">
                          <div dir="ltr" className="text-start">{u.email}</div>
                          {u.phoneNumber && (
                            <div dir="ltr" className="text-[11px] text-[#9E9EA8]/80 text-start">
                              {u.phoneNumber}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-[5px] border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-[#FEFEFE]">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-[#9E9EA8]">{u.businessName || "—"}</td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-[5px] border border-[#22C55E]/30 bg-[#22C55E]/10 px-2 py-0.5 text-[11px] font-semibold text-[#22C55E]">
                            {u.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-[#9E9EA8]">
              <span>
                {t.portals.admin.pageLabel} {pageNumber}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pageNumber <= 1 || usersLoading}
                  onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                  className="rounded-[6px] border border-white/15 px-3 py-1.5 font-semibold text-[#FEFEFE] disabled:opacity-40 cursor-pointer"
                >
                  {t.portals.admin.prevPage}
                </button>
                <button
                  type="button"
                  disabled={users.length < PAGE_SIZE || usersLoading}
                  onClick={() => setPageNumber((p) => p + 1)}
                  className="rounded-[6px] border border-white/15 px-3 py-1.5 font-semibold text-[#FEFEFE] disabled:opacity-40 cursor-pointer"
                >
                  {t.portals.admin.nextPage}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: Catalog Management */}
        {activeTab === "catalog" && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 flex-1 max-w-2xl">
                <form onSubmit={handleAddCategory} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder={t.portals.admin.quickCategoryTitle}
                    className="flex-1 rounded-[8px] border border-white/12 px-3 py-2 text-xs text-[#FEFEFE] placeholder:text-[#9E9EA8]/60 focus:border-white/40 focus:outline-none"
                    style={{ backgroundColor: "#141418" }}
                  />
                  <button
                    type="submit"
                    className="pressable rounded-[8px] border border-white/15 px-3.5 py-2 text-xs font-semibold text-[#FEFEFE] hover:border-white/40 cursor-pointer"
                  >
                    {t.portals.admin.addCategoryBtn}
                  </button>
                </form>

                <form onSubmit={handleAddBrand} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder={t.portals.admin.quickBrandTitle}
                    className="flex-1 rounded-[8px] border border-white/12 px-3 py-2 text-xs text-[#FEFEFE] placeholder:text-[#9E9EA8]/60 focus:border-white/40 focus:outline-none"
                    style={{ backgroundColor: "#141418" }}
                  />
                  <button
                    type="submit"
                    className="pressable rounded-[8px] border border-white/15 px-3.5 py-2 text-xs font-semibold text-[#FEFEFE] hover:border-white/40 cursor-pointer"
                  >
                    {t.portals.admin.addBrandBtn}
                  </button>
                </form>
              </div>

              <button
                type="button"
                onClick={openNewProductForm}
                className="pressable inline-flex items-center gap-1.5 rounded-[8px] px-4 py-2.5 text-xs font-bold text-[#FEFEFE] hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: "#B51219" }}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{t.portals.admin.addProductBtn}</span>
              </button>
            </div>

            {catalogError && (
              <div className="flex items-center gap-2 rounded-[10px] border border-[#D91C24]/40 bg-[#B51219]/15 px-4 py-3 text-xs text-[#FEFEFE]">
                <AlertCircle className="h-4 w-4 text-[#FF6B6B]" strokeWidth={1.75} />
                <span>{catalogError}</span>
              </div>
            )}

            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="rounded-[12px] border border-white/15 p-6 space-y-4"
                style={{ backgroundColor: "#141418" }}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#FEFEFE]">
                    {editingProductId ? t.portals.admin.editProductBtn : t.portals.admin.addProductBtn}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="text-xs text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
                  >
                    {t.portals.admin.cancelBtn}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-1">
                    <label className="block text-xs text-[#9E9EA8]">
                      {t.portals.admin.productNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="w-full rounded-[8px] border border-white/12 px-3 py-2 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                      style={{ backgroundColor: "#0B0B0D" }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-[#9E9EA8]">
                      {t.portals.admin.productPriceLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="w-full rounded-[8px] border border-white/12 px-3 py-2 text-sm text-[#FEFEFE] tabular-nums focus:border-white/50 focus:outline-none"
                      style={{ backgroundColor: "#0B0B0D" }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-[#9E9EA8]">
                      {t.portals.admin.productStockLabel}
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="w-full rounded-[8px] border border-white/12 px-3 py-2 text-sm text-[#FEFEFE] tabular-nums focus:border-white/50 focus:outline-none"
                      style={{ backgroundColor: "#0B0B0D" }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-[#9E9EA8]">
                      {t.portals.admin.productCategoryLabel}
                    </label>
                    <select
                      value={prodCategoryId}
                      onChange={(e) => setProdCategoryId(e.target.value)}
                      className="w-full rounded-[8px] border border-white/12 px-3 py-2 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                      style={{ backgroundColor: "#0B0B0D" }}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-[#9E9EA8]">
                      {t.portals.admin.productBrandLabel}
                    </label>
                    <select
                      value={prodBrandId}
                      onChange={(e) => setProdBrandId(e.target.value)}
                      className="w-full rounded-[8px] border border-white/12 px-3 py-2 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                      style={{ backgroundColor: "#0B0B0D" }}
                    >
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-[#9E9EA8]">
                      {t.portals.admin.productImageUrlLabel}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={prodImageUrl}
                      onChange={(e) => setProdImageUrl(e.target.value)}
                      placeholder="/images/parts/brembo-pads.jpg"
                      className="w-full rounded-[8px] border border-white/12 px-3 py-2 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                      style={{ backgroundColor: "#0B0B0D" }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs text-[#9E9EA8]">
                    {t.portals.admin.productDescLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    className="w-full rounded-[8px] border border-white/12 px-3 py-2 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                    style={{ backgroundColor: "#0B0B0D" }}
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="rounded-[8px] border border-white/15 px-4 py-2 text-xs font-semibold text-[#FEFEFE] cursor-pointer"
                  >
                    {t.portals.admin.cancelBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="pressable inline-flex items-center gap-2 rounded-[8px] px-5 py-2 text-xs font-bold text-[#FEFEFE] cursor-pointer disabled:opacity-60"
                    style={{ backgroundColor: "#B51219" }}
                  >
                    {savingProduct && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{t.portals.admin.saveProductBtn}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Products Table */}
            <div
              className="overflow-x-auto rounded-[12px] border border-white/10"
              style={{ backgroundColor: "#141418" }}
            >
              {catalogLoading ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 rounded-[8px] skeleton-shimmer" />
                  ))}
                </div>
              ) : (
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[#9E9EA8]">
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.productNameLabel}</th>
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.productCategoryLabel}</th>
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.productBrandLabel}</th>
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.productPriceLabel}</th>
                      <th className="px-4 py-3.5 text-start font-semibold">{t.portals.admin.productStockLabel}</th>
                      <th className="px-4 py-3.5 text-end font-semibold"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3.5 font-semibold text-[#FEFEFE]">{p.name}</td>
                        <td className="px-4 py-3.5 text-[#9E9EA8]">{p.categoryName}</td>
                        <td className="px-4 py-3.5 text-[#9E9EA8]">{p.brandName}</td>
                        <td className="px-4 py-3.5 font-bold tabular-nums text-[#FEFEFE]">
                          {p.price.toLocaleString()} {t.sections.egp}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums text-[#9E9EA8]">{p.stockCount}</td>
                        <td className="px-4 py-3.5 text-end">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProductForm(p)}
                              className="rounded-[6px] border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#FEFEFE] hover:border-white/40 cursor-pointer"
                            >
                              {t.portals.admin.editProductBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteProduct(p.id)}
                              className="rounded-[6px] border border-[#D91C24]/30 px-2.5 py-1 text-[11px] font-semibold text-[#FF6B6B] hover:border-[#D91C24] cursor-pointer"
                            >
                              {t.portals.admin.deleteProductBtn}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}

        {/* TAB 3: Register New Admin */}
        {activeTab === "admins" && (
          <form
            onSubmit={handleCreateAdmin}
            className="max-w-xl rounded-[12px] border border-white/10 p-6 space-y-5"
            style={{ backgroundColor: "#141418" }}
          >
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#FEFEFE]">
                {t.portals.admin.registerAdminTitle}
              </h2>
              <p className="text-xs text-[#9E9EA8]">{t.portals.admin.registerAdminSubtitle}</p>
            </div>

            {adminError && (
              <div className="flex items-center gap-2 rounded-[8px] border border-[#D91C24]/40 bg-[#B51219]/15 px-3.5 py-2.5 text-xs text-[#FF6B6B]">
                <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{adminError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs text-[#9E9EA8]">{t.auth.firstNameLabel}</label>
                <input
                  type="text"
                  required
                  value={admFirstName}
                  onChange={(e) => setAdmFirstName(e.target.value)}
                  className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                  style={{ backgroundColor: "#0B0B0D" }}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-[#9E9EA8]">{t.auth.lastNameLabel}</label>
                <input
                  type="text"
                  required
                  value={admLastName}
                  onChange={(e) => setAdmLastName(e.target.value)}
                  className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                  style={{ backgroundColor: "#0B0B0D" }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-[#9E9EA8]">
                {locale === "ar" ? "الاسم الظاهر" : "Display name"}
              </label>
              <input
                type="text"
                required
                value={admDisplayName}
                onChange={(e) => setAdmDisplayName(e.target.value)}
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#0B0B0D" }}
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs text-[#9E9EA8]">{t.auth.emailLabel}</label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={admEmail}
                  onChange={(e) => setAdmEmail(e.target.value)}
                  className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                  style={{ backgroundColor: "#0B0B0D" }}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-[#9E9EA8]">{t.auth.phoneLabel}</label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  value={admPhone}
                  onChange={(e) => setAdmPhone(e.target.value)}
                  placeholder="01012345678"
                  className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                  style={{ backgroundColor: "#0B0B0D" }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-[#9E9EA8]">{t.auth.passwordLabel}</label>
              <input
                type="password"
                dir="ltr"
                required
                minLength={8}
                value={admPassword}
                onChange={(e) => setAdmPassword(e.target.value)}
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#0B0B0D" }}
              />
              <p className="text-[11px] text-[#9E9EA8]">
                {locale === "ar"
                  ? "8 أحرف على الأقل تشمل حرف كبير وصغير ورقم ورمز."
                  : "Min 8 chars with uppercase, lowercase, number, and symbol."}
              </p>
            </div>

            <button
              type="submit"
              disabled={creatingAdmin}
              className="pressable inline-flex items-center gap-2 rounded-[8px] px-5 py-2.5 text-sm font-bold text-[#FEFEFE] hover:brightness-110 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: "#B51219" }}
            >
              {creatingAdmin && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />}
              <span>{t.portals.admin.registerAdminBtn}</span>
            </button>
          </form>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className="animate-toast-in fixed bottom-6 end-6 z-50 flex items-center gap-2 rounded-[10px] border border-white/15 px-4 py-3 text-xs font-semibold text-[#FEFEFE] shadow-2xl"
          style={{ backgroundColor: "#141418" }}
        >
          <CheckCircle2 className="h-4 w-4 text-[#22C55E]" strokeWidth={2} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-76px)]" style={{ backgroundColor: "#0B0B0D" }} />
      }
    >
      <RoleGuard allowedRoles={["Admin"]}>
        <AdminDashboardContent />
      </RoleGuard>
    </Suspense>
  );
}
