const test = require('node:test');
const assert = require('node:assert');
const { app } = require('../src/server');
const prisma = require('../src/config/db');

test('Backend Database Connection Test', async () => {
  const superAdmin = await prisma.user.findUnique({ where: { email: 'admin@sayif.dev' } });
  assert.ok(superAdmin, 'Super Admin user should exist in seeded database');
  assert.strictEqual(superAdmin.role, 'SUPER_ADMIN');
});

test('Public Projects Database Query', async () => {
  const projects = await prisma.project.findMany({ where: { isVisible: true } });
  assert.ok(Array.isArray(projects), 'Projects query should return an array');
  assert.ok(projects.length > 0, 'Seeded projects should exist');
});

test('Service Statuses Pipeline Query', async () => {
  const statuses = await prisma.serviceStatus.findMany({ orderBy: { order: 'asc' } });
  assert.ok(statuses.length >= 7, 'Default service pipeline statuses should exist');
});

test('Site Settings & Dynamic Theme Query', async () => {
  const theme = await prisma.siteSetting.findUnique({ where: { key: 'color_theme' } });
  assert.ok(theme, 'Color theme site setting should exist');
  const parsed = JSON.parse(theme.value);
  assert.ok(parsed.light && parsed.dark, 'Light and Dark mode color palettes should be present');
});
