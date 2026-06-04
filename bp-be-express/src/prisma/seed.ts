import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Seed Permissions
  const permissionsData = [
    { name: 'users:read', description: 'Membaca data user' },
    { name: 'users:write', description: 'Membuat, mengubah, dan menghapus user' },
    { name: 'roles:manage', description: 'Mengelola role dan permission' },
  ];

  const permissions: Record<string, any> = {};
  for (const perm of permissionsData) {
    permissions[perm.name] = await prisma.permission.upsert({
      where: { name: perm.name },
      update: {},
      create: perm,
    });
  }

  // 2. Seed Roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      description: 'Administrator dengan akses penuh',
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'USER' },
    update: {},
    create: {
      name: 'USER',
      description: 'Pengguna biasa',
    },
  });

  // 3. Link Permissions to Roles
  // Admin permissions (all)
  for (const perm of Object.values(permissions)) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: perm.id,
      },
    });
  }

  // User permissions (users:read only)
  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: {
        roleId: userRole.id,
        permissionId: permissions['users:read'].id,
      },
    },
    update: {},
    create: {
      roleId: userRole.id,
      permissionId: permissions['users:read'].id,
    },
  });

  // 4. Seed Users
  const adminEmail = 'admin@example.com';
  const userEmail = 'user@example.com';
  const password = await bcrypt.hash('Password123!', 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      roleId: adminRole.id,
    },
    create: {
      email: adminEmail,
      name: 'Admin',
      password,
      roleId: adminRole.id,
      isVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: userEmail },
    update: {
      roleId: userRole.id,
    },
    create: {
      email: userEmail,
      name: 'Regular User',
      password,
      roleId: userRole.id,
      isVerified: true,
    },
  });

  // eslint-disable-next-line no-console
  console.log('✅ Seed completed:');
  // eslint-disable-next-line no-console
  console.log(`   - ${adminEmail} (ADMIN) / Password123!`);
  // eslint-disable-next-line no-console
  console.log(`   - ${userEmail} (USER)  / Password123!`);
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
