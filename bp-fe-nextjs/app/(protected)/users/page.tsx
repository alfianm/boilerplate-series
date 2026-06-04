'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CalendarDays, 
  CheckCircle, 
  Loader2, 
  Pencil,
  Plus,
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  Trash2, 
  UserMinus, 
  Users, 
  XCircle 
} from 'lucide-react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/layouts/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useApiMutation, useApiQuery, extractErrorMessage } from '@/hooks/use-api';
import { useAuth } from '@/hooks/use-auth';
import { usersService } from '@/services/users.service';
import type { UpdateUserPayload } from '@/services/users.service';
import { authService } from '@/services/auth.service';
import { rolesService } from '@/services/roles.service';
import type { User } from '@/types/auth.types';
import { cn } from '@/lib/utils';

// Helper function to format dates nicely
function formatDate(value: string | undefined): string {
  if (!value) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default function UsersManagementPage() {
  const router = useRouter();
  const { user: currentUser, hasPermission } = useAuth();

  // Query and Pagination State
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  // Modal State for Add & Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRoleName, setFormRoleName] = useState('USER');
  const [formIsVerified, setFormIsVerified] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Auth Guard: check users:read permission
  const canReadUsers = hasPermission('users:read');
  const canWriteUsers = hasPermission('users:write');
  const canManageRoles = hasPermission('roles:manage');

  // Fetch users with query params
  const { 
    data: response, 
    isLoading, 
    isError, 
    error,
    refetch 
  } = useApiQuery({
    queryKey: ['users', { page, limit, search }],
    queryFn: () => usersService.getUsers({ page, limit, search }),
    enabled: canReadUsers,
  });

  // Fetch roles dynamically from database
  const { 
    data: rolesResponse 
  } = useApiQuery({
    queryKey: ['roles'],
    queryFn: () => rolesService.getRoles(),
    enabled: canReadUsers,
  });
  
  const availableRoles = rolesResponse?.data || [];

  // Delete user mutation
  const deleteMutation = useApiMutation({
    mutationFn: (id: string) => usersService.deleteUser(id),
    onSuccess: (res) => {
      toast.success(res.message ?? 'Pengguna berhasil dihapus');
      setConfirmingDeleteId(null);
      void refetch();
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, 'Gagal menghapus pengguna'));
      setConfirmingDeleteId(null);
    }
  });

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  // Open modal for new user registration
  const openCreateModal = () => {
    setModalMode('create');
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormPassword('');
    setFormRoleName('USER');
    setFormIsVerified(false);
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open modal for editing existing user
  const openEditModal = (usr: User) => {
    setModalMode('edit');
    setEditingUser(usr);
    setFormName(usr.name || '');
    setFormEmail(usr.email);
    setFormPassword(''); // Password remains empty unless updating
    setFormRoleName(usr.role);
    setFormIsVerified(usr.isVerified);
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Validate form inputs
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!formName.trim()) {
      errors.name = 'Nama wajib diisi';
    } else if (formName.length < 2) {
      errors.name = 'Nama minimal 2 karakter';
    }
    
    if (!formEmail.trim()) {
      errors.email = 'Email wajib diisi';
    } else if (!/\S+@\S+\.\S+/.test(formEmail)) {
      errors.email = 'Format email tidak valid';
    }
    
    if (modalMode === 'create') {
      if (!formPassword) {
        errors.password = 'Password wajib diisi';
      } else if (formPassword.length < 8) {
        errors.password = 'Password minimal 8 karakter';
      }
    } else if (modalMode === 'edit' && formPassword && formPassword.length < 8) {
      errors.password = 'Password minimal 8 karakter';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Form Submission for both Add and Edit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      if (modalMode === 'create') {
        // 1. Register new user
        const regRes = await authService.register({
          name: formName,
          email: formEmail,
          password: formPassword,
        });
        
        if (!regRes.success) throw new Error(regRes.message);
        const newUserId = regRes.data.user.id;
        
        // 2. If dynamic role is selected and differs from USER, assign it using its role ID
        if (formRoleName !== 'USER' && canManageRoles) {
          const roleObj = availableRoles.find((r) => r.name === formRoleName);
          if (roleObj) {
            await rolesService.assignUserRole(newUserId, roleObj.id);
          }
        }
        
        // 3. Update isVerified if requested
        if (formIsVerified) {
          await usersService.updateUser(newUserId, { isVerified: true });
        }
        
        toast.success('Pengguna baru berhasil ditambahkan');
      } else {
        // Edit mode
        if (!editingUser) return;
        
        // 1. Update basic information
        const updatePayload: UpdateUserPayload = {
          name: formName,
          email: formEmail,
          isVerified: formIsVerified,
        };
        
        if (formPassword) {
          updatePayload.password = formPassword;
        }
        
        const updateRes = await usersService.updateUser(editingUser.id, updatePayload);
        if (!updateRes.success) throw new Error(updateRes.message);
        
        // 2. If role changed and user has permission to manage roles, update role assignment
        if (formRoleName !== editingUser.role && canManageRoles) {
          const roleObj = availableRoles.find((r) => r.name === formRoleName);
          if (roleObj) {
            await rolesService.assignUserRole(editingUser.id, roleObj.id);
          }
        }
        
        toast.success('Informasi pengguna berhasil diperbarui');
      }
      
      setIsModalOpen(false);
      void refetch();
    } catch (error) {
      toast.error(extractErrorMessage(error, `Gagal ${modalMode === 'create' ? 'menambahkan' : 'memperbarui'} pengguna`));
    } finally {
      setIsSubmitting(false);
    }
  };

  // If user does not have permission to read users, show Access Denied
  if (!canReadUsers) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-8" />
        </div>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-foreground">Akses Ditolak</h2>
        <p className="mb-6 text-sm text-muted-foreground">
          Halaman ini memerlukan hak akses `users:read`. Akun Anda saat ini tidak memiliki hak akses tersebut.
        </p>
        <Button onClick={() => router.push('/dashboard')}>
          Kembali ke Dashboard
        </Button>
      </div>
    );
  }

  const usersList = response?.data || [];
  const meta = response?.meta;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title="Manajemen Pengguna"
        description="Daftar seluruh pengguna sistem. Anda dapat memantau status, hak akses, menambah, mengedit, dan menghapus akun pengguna."
        actions={
          canWriteUsers ? (
            <Button onClick={openCreateModal} className="gap-1.5 shadow-sm">
              <Plus className="size-4" />
              Tambah Pengguna
            </Button>
          ) : undefined
        }
      />

      {/* Toolbar & Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama atau email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1); // Reset page to 1 on new search
            }}
            className="pl-9"
          />
        </div>
        
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Baris per halaman:</span>
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="overflow-hidden border bg-card/60 shadow backdrop-blur-sm">
        <CardHeader className="pb-3 border-b">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="size-4 text-primary" />
                Daftar Pengguna
              </CardTitle>
              <CardDescription>
                {isLoading ? 'Sedang memuat data...' : `Total ${meta?.total || 0} pengguna terdaftar`}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          
          {/* Loading state */}
          {isLoading && (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-2">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground animate-pulse">Memuat daftar pengguna...</p>
            </div>
          )}

          {/* Error State */}
          {isError && !isLoading && (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-2 p-4 text-center">
              <XCircle className="size-10 text-destructive" />
              <h3 className="font-semibold text-foreground">Gagal memuat data</h3>
              <p className="max-w-md text-xs text-muted-foreground">
                {error instanceof Error ? error.message : 'Terjadi kesalahan saat berkomunikasi dengan server backend.'}
              </p>
              <Button variant="outline" size="sm" onClick={() => void refetch()} className="mt-2">
                Coba Lagi
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !isError && usersList.length === 0 && (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 p-4 text-center">
              <UserMinus className="size-12 text-muted-foreground/60" />
              <h3 className="font-semibold text-foreground">Pengguna tidak ditemukan</h3>
              <p className="max-w-xs text-xs text-muted-foreground">
                Tidak ada pengguna yang cocok dengan kueri pencarian &quot;{search}&quot;. Coba kata kunci lain.
              </p>
            </div>
          )}

          {/* Data Table */}
          {!isLoading && !isError && usersList.length > 0 && (
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b bg-muted/30 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <th className="px-6 py-4">Nama</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4 text-center">Verifikasi</th>
                    <th className="px-6 py-4">Bergabung</th>
                    {canWriteUsers && <th className="px-6 py-4 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {usersList.map((usr) => {
                    const isSelf = usr.id === currentUser?.id;
                    const isConfirming = confirmingDeleteId === usr.id;
                    
                    return (
                      <tr 
                        key={usr.id} 
                        className={cn(
                          "transition-colors hover:bg-muted/20",
                          isSelf && "bg-primary/5 hover:bg-primary/10"
                        )}
                      >
                        {/* Name Column */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 font-medium text-primary">
                              {usr.name ? usr.name.slice(0, 2).toUpperCase() : 'U'}
                            </div>
                            <div>
                              <span className="font-medium text-foreground">
                                {usr.name || '-'}
                              </span>
                              {isSelf && (
                                <span className="ml-2 inline-flex items-center rounded-md bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                                  Anda
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        
                        {/* Email Column */}
                        <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                          {usr.email}
                        </td>
                        
                        {/* Role Column */}
                        <td className="px-6 py-4">
                          <span 
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium border uppercase",
                              usr.role === 'ADMIN' 
                                ? "bg-red-500/10 text-red-500 border-red-500/20" 
                                : "bg-blue-500/10 text-blue-500 border-blue-500/20"
                            )}
                          >
                            {usr.role === 'ADMIN' ? (
                              <ShieldCheck className="size-3.5" />
                            ) : (
                              <Users className="size-3.5" />
                            )}
                            {usr.role}
                          </span>
                        </td>
                        
                        {/* Verified Column */}
                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center">
                            {usr.isVerified ? (
                              <CheckCircle className="size-4 text-green-500" aria-label="Terverifikasi" />
                            ) : (
                              <XCircle className="size-4 text-muted-foreground/60" aria-label="Belum Verifikasi" />
                            )}
                          </div>
                        </td>
                        
                        {/* Joined Column */}
                        <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-xs">
                            <CalendarDays className="size-3.5" />
                            {formatDate(usr.createdAt)}
                          </div>
                        </td>
                        
                        {/* Action Column (Only if users:write exists) */}
                        {canWriteUsers && (
                          <td className="px-6 py-4 text-right">
                            {isSelf ? (
                              <span className="text-xs text-muted-foreground italic">Tidak ada aksi</span>
                            ) : isConfirming ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => setConfirmingDeleteId(null)}
                                  className="h-7 px-2 text-xs"
                                >
                                  Batal
                                </Button>
                                <Button 
                                  variant="destructive" 
                                  size="sm" 
                                  onClick={() => handleDelete(usr.id)}
                                  disabled={deleteMutation.isPending}
                                  className="h-7 px-2 text-xs gap-1"
                                >
                                  {deleteMutation.isPending && <Loader2 className="size-3 animate-spin" />}
                                  Ya, Hapus
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-1">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  onClick={() => openEditModal(usr)}
                                  className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full"
                                  aria-label={`Edit user ${usr.name || usr.email}`}
                                >
                                  <Pencil className="size-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  onClick={() => setConfirmingDeleteId(usr.id)}
                                  className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                                  aria-label={`Hapus user ${usr.name || usr.email}`}
                                >
                                  <Trash2 className="size-4" />
                                </Button>
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!isLoading && !isError && usersList.length > 0 && meta && (
            <div className="flex flex-col gap-4 border-t px-6 py-4 sm:flex-row sm:items-center sm:justify-between bg-muted/10">
              <p className="text-xs text-muted-foreground text-center sm:text-left">
                Menampilkan <span className="font-semibold text-foreground">{usersList.length}</span> dari{' '}
                <span className="font-semibold text-foreground">{meta.total}</span> pengguna terdaftar
                (Halaman {meta.page} dari {meta.totalPages})
              </p>
              
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="text-xs h-8 px-3"
                >
                  Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((prev) => Math.min(prev + 1, meta.totalPages))}
                  disabled={page === meta.totalPages || meta.totalPages === 0}
                  className="text-xs h-8 px-3"
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          )}

        </CardContent>
      </Card>

      {/* Modal Dialog for Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-background/85 backdrop-blur-md transition-opacity animate-in fade-in duration-200" 
            onClick={() => !isSubmitting && setIsModalOpen(false)}
          />
          
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border bg-card p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-foreground">
                {modalMode === 'create' ? 'Tambah Pengguna Baru' : 'Edit Pengguna'}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {modalMode === 'create' 
                  ? 'Masukkan informasi di bawah untuk mendaftarkan akun baru ke sistem.' 
                  : 'Perbarui detail data akun pengguna di bawah.'}
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              
              {/* Name Field */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="modal-name" className="text-xs font-semibold text-foreground">Nama Lengkap</label>
                <Input
                  id="modal-name"
                  placeholder="Contoh: Budi Santoso"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  disabled={isSubmitting}
                  aria-invalid={!!formErrors.name}
                />
                {formErrors.name && (
                  <span className="text-[10px] text-destructive font-medium">{formErrors.name}</span>
                )}
              </div>
              
              {/* Email Field */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="modal-email" className="text-xs font-semibold text-foreground">Email</label>
                <Input
                  id="modal-email"
                  type="email"
                  placeholder="budi@example.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  disabled={isSubmitting}
                  aria-invalid={!!formErrors.email}
                />
                {formErrors.email && (
                  <span className="text-[10px] text-destructive font-medium">{formErrors.email}</span>
                )}
              </div>
              
              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="modal-password" className="text-xs font-semibold text-foreground">
                    Password
                  </label>
                  {modalMode === 'edit' && (
                    <span className="text-[10px] text-muted-foreground italic">Kosongkan jika tidak diubah</span>
                  )}
                </div>
                <Input
                  id="modal-password"
                  type="password"
                  placeholder={modalMode === 'create' ? 'Minimal 8 karakter' : 'Password baru (opsional)'}
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  disabled={isSubmitting}
                  aria-invalid={!!formErrors.password}
                />
                {formErrors.password && (
                  <span className="text-[10px] text-destructive font-medium">{formErrors.password}</span>
                )}
              </div>

              {/* Role & Verification Container */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                {/* Role Field (Loaded dynamically from database) */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="modal-role" className="text-xs font-semibold text-foreground">Role</label>
                  <select
                    id="modal-role"
                    value={formRoleName}
                    onChange={(e) => setFormRoleName(e.target.value)}
                    disabled={isSubmitting || !canManageRoles}
                    className="h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring uppercase"
                  >
                    {availableRoles.length === 0 ? (
                      <option value={formRoleName}>{formRoleName}</option>
                    ) : (
                      availableRoles.map((role) => (
                        <option key={role.id} value={role.name}>
                          {role.name}
                        </option>
                      ))
                    )}
                  </select>
                  {!canManageRoles && (
                    <span className="text-[9px] text-muted-foreground italic">Memerlukan izin `roles:manage` untuk mengubah role.</span>
                  )}
                </div>
                
                {/* Verification Field */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-foreground">Status Verifikasi</span>
                  <label className="relative inline-flex items-center cursor-pointer mt-1.5">
                    <input
                      type="checkbox"
                      checked={formIsVerified}
                      onChange={(e) => setFormIsVerified(e.target.checked)}
                      disabled={isSubmitting}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-background after:border-border after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                    <span className="ml-2 text-xs font-medium text-muted-foreground select-none">
                      {formIsVerified ? 'Terverifikasi' : 'Belum Verifikasi'}
                    </span>
                  </label>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="mt-4 flex justify-end gap-2 border-t pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                  className="h-9 text-xs"
                >
                  Batal
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="h-9 text-xs gap-1.5"
                >
                  {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
                  {modalMode === 'create' ? 'Tambah' : 'Simpan Perubahan'}
                </Button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
