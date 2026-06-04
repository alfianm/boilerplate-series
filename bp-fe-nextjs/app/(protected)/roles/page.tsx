'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Check, 
  KeyRound, 
  Loader2, 
  Lock, 
  Pencil,
  Plus, 
  ShieldAlert, 
  Trash2, 
  UserCheck, 
  XCircle 
} from 'lucide-react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/layouts/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useApiMutation, useApiQuery, extractErrorMessage } from '@/hooks/use-api';
import { useAuth } from '@/hooks/use-auth';
import { rolesService } from '@/services/roles.service';
import type { Role } from '@/services/roles.service';
import { cn } from '@/lib/utils';

export default function RolesManagementPage() {
  const router = useRouter();
  const { hasPermission } = useAuth();

  // Queries
  const { 
    data: rolesResponse, 
    isLoading: isRolesLoading, 
    isError: isRolesError, 
    error: rolesError,
    refetch: refetchRoles 
  } = useApiQuery({
    queryKey: ['roles'],
    queryFn: () => rolesService.getRoles(),
    enabled: hasPermission('roles:manage'),
  });

  const { 
    data: permissionsResponse, 
    isLoading: isPermsLoading 
  } = useApiQuery({
    queryKey: ['permissions'],
    queryFn: () => rolesService.getPermissions(),
    enabled: hasPermission('roles:manage'),
  });

  // Mutations
  const createMutation = useApiMutation({
    mutationFn: (payload: { name: string; description?: string; permissions?: string[] }) => 
      rolesService.createRole(payload),
    onSuccess: () => {
      toast.success('Role baru berhasil dibuat');
      setIsModalOpen(false);
      void refetchRoles();
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, 'Gagal membuat role'));
    }
  });

  const updateMutation = useApiMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { name?: string; description?: string; permissions?: string[] } }) => 
      rolesService.updateRole(id, payload),
    onSuccess: () => {
      toast.success('Role berhasil diperbarui');
      setIsModalOpen(false);
      void refetchRoles();
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, 'Gagal memperbarui role'));
    }
  });

  const deleteMutation = useApiMutation({
    mutationFn: (id: string) => rolesService.deleteRole(id),
    onSuccess: () => {
      toast.success('Role berhasil dihapus');
      setConfirmingDeleteId(null);
      void refetchRoles();
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, 'Gagal menghapus role'));
      setConfirmingDeleteId(null);
    }
  });

  // Modal & Selection States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  // Form States
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPermissions, setFormPermissions] = useState<string[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Auth Guard: check roles:manage
  if (!hasPermission('roles:manage')) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-8" />
        </div>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-foreground">Akses Ditolak</h2>
        <p className="mb-6 text-sm text-muted-foreground">
          Halaman ini hanya dapat diakses oleh akun dengan izin `roles:manage`. Akun Anda saat ini tidak memiliki hak akses tersebut.
        </p>
        <Button onClick={() => router.push('/dashboard')}>
          Kembali ke Dashboard
        </Button>
      </div>
    );
  }

  // Open modal for Create Role
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedRole(null);
    setFormName('');
    setFormDescription('');
    setFormPermissions([]);
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open modal for Edit Role
  const openEditModal = (role: Role) => {
    setModalMode('edit');
    setSelectedRole(role);
    setFormName(role.name);
    setFormDescription(role.description || '');
    setFormPermissions(role.permissions || []);
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Toggle permission selection
  const handleTogglePermission = (name: string) => {
    setFormPermissions((prev) => 
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    );
  };

  // Form Validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formName.trim()) {
      errors.name = 'Nama role wajib diisi';
    } else if (formName.trim().length < 2) {
      errors.name = 'Nama role minimal 2 karakter';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Submit Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: formName.trim().toUpperCase(),
      description: formDescription.trim() || undefined,
      permissions: formPermissions,
    };

    if (modalMode === 'create') {
      createMutation.mutate(payload);
    } else if (selectedRole) {
      updateMutation.mutate({ id: selectedRole.id, payload });
    }
  };

  const handleConfirmDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const roles = rolesResponse?.data || [];
  const permissionsList = permissionsResponse?.data || [];
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title="Role & Hak Akses"
        description="Kelola tingkat otoritas pengguna (Role) dan tetapkan izin modular (Permission) secara dinamis."
        actions={
          <Button onClick={openCreateModal} className="gap-1.5 shadow-sm">
            <Plus className="size-4" />
            Tambah Role Baru
          </Button>
        }
      />

      {/* Main Grid View */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Roles List Section */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-foreground tracking-tight flex items-center gap-1.5">
            <KeyRound className="size-4 text-primary" />
            Daftar Peran Aktif ({roles.length})
          </h3>

          {/* Loading Roles State */}
          {isRolesLoading && (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-2 border rounded-xl bg-card/40">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Memuat data role...</p>
            </div>
          )}

          {/* Error State */}
          {isRolesError && (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 p-4 text-center border rounded-xl bg-card">
              <XCircle className="size-10 text-destructive" />
              <h3 className="font-semibold text-foreground">Gagal memuat data role</h3>
              <p className="max-w-md text-xs text-muted-foreground">
                {rolesError instanceof Error ? rolesError.message : 'Terjadi kesalahan sistem.'}
              </p>
              <Button variant="outline" size="sm" onClick={() => void refetchRoles()}>
                Coba Lagi
              </Button>
            </div>
          )}

          {/* Roles Data Cards */}
          {!isRolesLoading && !isRolesError && roles.map((role) => {
            const isSystemRole = role.name === 'ADMIN' || role.name === 'USER';
            const isConfirming = confirmingDeleteId === role.id;

            return (
              <Card key={role.id} className="relative overflow-hidden border bg-card/60 shadow-sm backdrop-blur-sm transition-shadow hover:shadow">
                <CardHeader className="pb-2 border-b flex flex-row items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base tracking-tight font-bold">{role.name}</CardTitle>
                      {isSystemRole ? (
                        <span className="inline-flex items-center gap-1 rounded bg-muted border text-[9px] font-bold px-1.5 py-0.5 text-muted-foreground uppercase">
                          <Lock className="size-2.5" /> Sistem
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-primary/10 border border-primary/20 text-[9px] font-bold px-1.5 py-0.5 text-primary uppercase">
                          Kustom
                        </span>
                      )}
                    </div>
                    <CardDescription className="text-xs mt-1 text-muted-foreground">
                      {role.description || 'Tidak ada deskripsi.'}
                    </CardDescription>
                  </div>

                  {/* Actions (Only show delete/edit actions with correct protections) */}
                  <div className="flex items-center gap-1.5 self-center">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => openEditModal(role)}
                      className="h-8 px-2.5 text-xs gap-1 hover:bg-muted"
                    >
                      <Pencil className="size-3.5" /> Edit
                    </Button>
                    
                    {!isSystemRole && (
                      isConfirming ? (
                        <div className="flex items-center gap-1">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setConfirmingDeleteId(null)}
                            className="h-7 px-2 text-[10px]"
                          >
                            Batal
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="sm" 
                            onClick={() => handleConfirmDelete(role.id)}
                            disabled={deleteMutation.isPending}
                            className="h-7 px-2 text-[10px] gap-1"
                          >
                            {deleteMutation.isPending && <Loader2 className="size-2.5 animate-spin" />}
                            Ya
                          </Button>
                        </div>
                      ) : (
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => setConfirmingDeleteId(role.id)}
                          className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                          aria-label={`Hapus role ${role.name}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-3">
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      Hak Akses / Permissions ({role.permissions.length}):
                    </span>
                    {role.permissions.length === 0 ? (
                      <span className="text-xs text-muted-foreground italic">Tidak memiliki hak akses apapun.</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {role.permissions.map((perm) => (
                          <span 
                            key={perm} 
                            className="inline-flex items-center rounded-full bg-primary/5 border border-primary/10 px-2 py-0.5 text-xs font-medium text-primary font-mono"
                          >
                            {perm}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* System Permissions Side Info Panel */}
        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-foreground tracking-tight flex items-center gap-1.5">
            <UserCheck className="size-4 text-primary" />
            Hak Akses Sistem ({permissionsList.length})
          </h3>

          <Card className="border bg-card/40 backdrop-blur-sm shadow-sm">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Kamus Izin Modular</CardTitle>
              <CardDescription className="text-xs">Daftar hak akses modular yang terdaftar dalam database sistem backend.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 flex flex-col gap-3">
              {isPermsLoading && (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="size-6 animate-spin text-muted-foreground" />
                </div>
              )}
              {!isPermsLoading && permissionsList.map((perm) => (
                <div key={perm.id} className="flex flex-col border-b last:border-b-0 pb-2.5 last:pb-0">
                  <span className="font-mono text-xs font-semibold text-primary">{perm.name}</span>
                  <span className="text-[11px] text-muted-foreground mt-0.5">{perm.description || 'Tidak ada keterangan deskripsi.'}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

      </div>

      {/* Slide-over Modal: Create or Edit Role */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div 
            className="fixed inset-0 bg-background/85 backdrop-blur-md" 
            onClick={() => !isSubmitting && setIsModalOpen(false)}
          />
          
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border bg-card p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-foreground">
                {modalMode === 'create' ? 'Tambah Role Baru' : 'Edit Hak Akses Role'}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {modalMode === 'create' 
                  ? 'Konfigurasikan peran pengguna kustom dan tentukan hak aksesnya.' 
                  : `Perbarui konfigurasi peran ${formName}. Perubahan akan langsung berdampak pada user.`}
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              
              {/* Name Input */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="role-name" className="text-xs font-semibold text-foreground">Nama Role</label>
                <Input
                  id="role-name"
                  placeholder="Contoh: EDITOR, MANAGER"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  disabled={isSubmitting || (modalMode === 'edit' && (selectedRole?.name === 'ADMIN' || selectedRole?.name === 'USER'))}
                  className="uppercase"
                  aria-invalid={!!formErrors.name}
                />
                {formErrors.name && (
                  <span className="text-[10px] text-destructive font-medium">{formErrors.name}</span>
                )}
                {modalMode === 'edit' && (selectedRole?.name === 'ADMIN' || selectedRole?.name === 'USER') && (
                  <span className="text-[9px] text-muted-foreground italic">Nama sistem default ADMIN / USER tidak dapat diganti.</span>
                )}
              </div>
              
              {/* Description Input */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="role-desc" className="text-xs font-semibold text-foreground">Deskripsi Peran</label>
                <Input
                  id="role-desc"
                  placeholder="Keterangan fungsi dari role ini..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              {/* Permissions Selector Checkboxes */}
              <div className="flex flex-col gap-2 pt-1 border-t">
                <span className="text-xs font-semibold text-foreground">Pilih Hak Akses (Permissions)</span>
                {isPermsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="size-4 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2 max-h-[180px] overflow-y-auto pr-1">
                    {permissionsList.map((perm) => {
                      const isChecked = formPermissions.includes(perm.name);
                      
                      return (
                        <div 
                          key={perm.id} 
                          onClick={() => !isSubmitting && handleTogglePermission(perm.name)}
                          className={cn(
                            "flex items-start gap-2.5 rounded-lg border p-2.5 cursor-pointer hover:bg-muted/40 transition-colors select-none",
                            isChecked ? "bg-primary/5 border-primary/20" : "bg-card border-border"
                          )}
                        >
                          <div 
                            className={cn(
                              "flex size-4 shrink-0 items-center justify-center rounded border text-background-foreground",
                              isChecked ? "bg-primary border-primary text-primary-foreground" : "border-border bg-background"
                            )}
                          >
                            {isChecked && <Check className="size-3" />}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-mono text-[11px] font-semibold text-primary">{perm.name}</span>
                            <span className="text-[9px] text-muted-foreground mt-0.5 leading-normal">{perm.description || '-'}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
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
                  {modalMode === 'create' ? 'Buat Role' : 'Simpan Hak Akses'}
                </Button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
