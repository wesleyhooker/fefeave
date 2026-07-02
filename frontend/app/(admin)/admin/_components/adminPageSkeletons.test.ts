import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(relativePath: string): string {
  return readFileSync(new URL(`./${relativePath}`, import.meta.url), 'utf8');
}

function readAdmin(relativePath: string): string {
  return readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');
}

test('AdminPageSkeletons centralizes warm-clay primitives and page shells', () => {
  const skeletons = read('AdminPageSkeletons.tsx');
  assert.match(skeletons, /export function SkeletonBar/);
  assert.match(skeletons, /bg-admin-mutedStrip/);
  assert.match(skeletons, /export function ShowDetailPageSkeleton/);
  assert.match(skeletons, /export function VendorDetailPageSkeleton/);
  assert.match(skeletons, /export function PurchasesHeroSkeleton/);
  assert.match(skeletons, /export function BusinessHealthContentSkeleton/);
  assert.match(skeletons, /export function LedgerPageSkeleton/);
  assert.match(skeletons, /export function SettingsAccountsPageSkeleton/);
  assert.match(skeletons, /SHOW_DETAIL_PAGE_GRID/);
  assert.match(skeletons, /VENDOR_DETAIL_PAGE_GRID/);
  assert.match(skeletons, /PURCHASES_HERO_SHELL/);
  assert.match(skeletons, /BH_HERO_SHELL/);
});

test('entity detail pages use shared page skeletons', () => {
  const showDetail = readAdmin('shows/[id]/ShowDetailView.tsx');
  const vendorDetail = readAdmin('wholesalers/[id]/WholesalerDetailView.tsx');
  assert.match(showDetail, /ShowDetailPageSkeleton/);
  assert.doesNotMatch(showDetail, /Loading show details/);
  assert.match(vendorDetail, /VendorDetailPageSkeleton/);
  assert.doesNotMatch(vendorDetail, /Loading vendor/);
});

test('top-level and settings routes use layout-matching skeletons', () => {
  const ledgerPage = readAdmin('ledger/page.tsx');
  const accountsPage = readAdmin('settings/accounts/page.tsx');
  const purchasesView = readAdmin(
    'purchases/_components/PurchasesIndexView.tsx',
  );
  const businessHealth = readAdmin(
    'business-health/BusinessHealthPageContent.tsx',
  );
  const financialSettings = readAdmin(
    'settings/financial/FinancialPreferencesPageContent.tsx',
  );

  assert.match(ledgerPage, /LedgerPageSkeleton/);
  assert.doesNotMatch(ledgerPage, /BalancesPageSkeleton/);
  assert.match(accountsPage, /SettingsAccountsPageSkeleton/);
  assert.match(purchasesView, /PurchasesHeroSkeleton/);
  assert.match(purchasesView, /PurchasesFeedListSkeleton/);
  assert.match(businessHealth, /BusinessHealthContentSkeleton/);
  assert.doesNotMatch(businessHealth, /BusinessHealthPageSkeleton/);
  assert.match(financialSettings, /SettingsFinancialContentSkeleton/);
});

test('balances route loading reuses vendors index skeleton', () => {
  const balancesLoading = readAdmin('balances/loading.tsx');
  assert.match(balancesLoading, /BalancesPageSkeleton/);
  assert.doesNotMatch(balancesLoading, /bg-gray-100/);
});
