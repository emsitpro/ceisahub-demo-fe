import { describe, expect, it } from 'vitest';
import { findActiveNav, isActivePath, routeCrumb } from './active-route';
import { ADMIN_NAV, TENANT_NAV, navFor } from './nav';

describe('isActivePath', () => {
  it('matches the exact path', () => {
    expect(isActivePath('/pabean/bc20', '/pabean/bc20')).toBe(true);
  });

  it('matches a child route — a detail page keeps its menu entry lit', () => {
    expect(isActivePath('/pabean/bc20/203239-202026-02200000-32', '/pabean/bc20')).toBe(true);
  });

  it('ignores query and fragment', () => {
    expect(isActivePath('/pabean/bc20?page=2', '/pabean/bc20')).toBe(true);
    expect(isActivePath('/pabean/bc20#top', '/pabean/bc20')).toBe(true);
  });

  it('does not match a sibling that merely shares a prefix', () => {
    expect(isActivePath('/pabean/bc30', '/pabean/bc20')).toBe(false);
    expect(isActivePath('/pabean/bc200', '/pabean/bc20')).toBe(false);
  });

  it('keeps root exact so Home is not always active', () => {
    expect(isActivePath('/', '/')).toBe(true);
    expect(isActivePath('/pabean/bc20', '/')).toBe(false);
  });
});

describe('findActiveNav', () => {
  it('finds the parent for a top-level link', () => {
    expect(findActiveNav(TENANT_NAV, '/')?.item.label).toBe('Home');
  });

  it('finds parent and child for a child link', () => {
    const active = findActiveNav(TENANT_NAV, '/pabean/bc20');
    expect(active?.item.label).toBe('Dokumen Pabean');
    expect(active?.child?.label).toBe('Impor · BC 2.0');
  });

  it('keeps the parent and child on a detail route', () => {
    const active = findActiveNav(TENANT_NAV, '/pabean/bc20/203239-202026-02200000-32');
    expect(active?.item.label).toBe('Dokumen Pabean');
    expect(active?.child?.label).toBe('Impor · BC 2.0');
  });

  it('prefers the deepest match when an item and a child both match', () => {
    const active = findActiveNav(ADMIN_NAV, '/admin/perusahaan');
    expect(active?.item.label).toBe('Admin Panel');
    expect(active?.child?.label).toBe('Daftar Perusahaan');
  });

  it('lights a childless item from a route below it', () => {
    const active = findActiveNav(TENANT_NAV, '/referensi/kantor');
    expect(active?.item.label).toBe('Referensi Pabean');
    expect(active?.child).toBeUndefined();
  });

  it('returns null for a route outside the menu', () => {
    expect(findActiveNav(TENANT_NAV, '/tidak-ada')).toBeNull();
  });
});

describe('navFor', () => {
  it('gives a superadmin only the admin menu', () => {
    const nav = navFor('superadmin');
    expect(nav).toBe(ADMIN_NAV);
    expect(nav.map((g) => g.label)).toEqual(['MENU UTAMA']);
    expect(nav[0].items.map((i) => i.label)).toEqual(['Home', 'Admin Panel']);
  });

  it('never offers customs documents to a superadmin', () => {
    const labels = navFor('superadmin').flatMap((g) => g.items.map((i) => i.label));
    expect(labels).not.toContain('Dokumen Pabean');
    expect(labels).not.toContain('Laporan');
    expect(labels).not.toContain('Data Master');
    expect(labels).not.toContain('Referensi Pabean');
  });

  it('matches the role case-insensitively', () => {
    expect(navFor('SuperAdmin')).toBe(ADMIN_NAV);
  });

  it('gives every other role the tenant menu', () => {
    for (const role of ['ppjk', 'user', 'admin', undefined]) {
      expect(navFor(role)).toBe(TENANT_NAV);
    }
  });

  it('resolves the admin company list from the admin menu', () => {
    const active = findActiveNav(ADMIN_NAV, '/admin/perusahaan');
    expect(active?.item.label).toBe('Admin Panel');
    expect(active?.child?.label).toBe('Daftar Perusahaan');
  });
});

describe('routeCrumb', () => {
  const snapshot = (...crumbs: (string | undefined)[]) => {
    let node: unknown = null;
    for (const crumb of [...crumbs].reverse()) {
      node = { data: crumb === undefined ? {} : { crumb }, firstChild: node };
    }
    return node as Parameters<typeof routeCrumb>[0];
  };

  it('returns nothing when no route carries a crumb', () => {
    expect(routeCrumb(snapshot(undefined, undefined))).toBeNull();
    expect(routeCrumb(null)).toBeNull();
  });

  it('reads the crumb of a lazily loaded leaf', () => {
    expect(routeCrumb(snapshot(undefined, undefined, 'Upload Data'))).toBe('Upload Data');
  });

  it('lets the deepest crumb win', () => {
    expect(routeCrumb(snapshot('BC 2.0', 'Perekaman Dokumen'))).toBe('Perekaman Dokumen');
  });

  it('keeps a parent crumb when the leaf has none', () => {
    expect(routeCrumb(snapshot('Upload Data', undefined))).toBe('Upload Data');
  });
});
