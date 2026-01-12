/**
 * End-to-end tests for plan management workflow
 * Tests complete user scenarios from UI perspective
 */

import { by, device, element, expect, waitFor } from 'detox';

describe('Plan Management E2E', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  afterAll(async () => {
    await device.terminateApp();
  });

  describe('Complete Plan Management Flow', () => {
    it('should create, edit, update status, and delete a plan', async () => {
      await waitFor(element(by.text('My Plans')))
        .toBeVisible()
        .withTimeout(3000);

      await waitFor(element(by.text('No plans yet. Create your first plan!')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('+ Create')).tap();

      await waitFor(element(by.text('Create Plan')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.id('plan-content-input')).replaceText('E2E Test Plan');
      await element(by.id('start-time-input')).replaceText('2025-12-29 10:00');
      await element(by.id('end-time-input')).replaceText('2025-12-29 11:00');

      await element(by.text('Create')).tap();

      await waitFor(element(by.text('My Plans')))
        .toBeVisible()
        .withTimeout(3000);

      await waitFor(element(by.text('E2E Test Plan')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.text('E2E Test Plan')).tap();

      await waitFor(element(by.text('Edit Plan')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.id('plan-content-input')).clearText();
      await element(by.id('plan-content-input')).replaceText('Updated E2E Test Plan');

      await element(by.text('Save Changes')).tap();

      await waitFor(element(by.text('My Plans')))
        .toBeVisible()
        .withTimeout(3000);

      await waitFor(element(by.text('Updated E2E Test Plan')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.text('Updated E2E Test Plan')).tap();

      await waitFor(element(by.text('Edit Plan')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.text('Completed')).tap();
      await element(by.text('Save Changes')).tap();

      await waitFor(element(by.text('My Plans')))
        .toBeVisible()
        .withTimeout(3000);

      await waitFor(element(by.text('Completed')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.text('Updated E2E Test Plan')).swipe('left');

      await waitFor(element(by.text('Delete Plan')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('Delete')).tap();

      await waitFor(element(by.text('No plans yet. Create your first plan!')))
        .toBeVisible()
        .withTimeout(3000);
    });
  });

  describe('Search and Filter Flow', () => {
    beforeAll(async () => {
      await element(by.text('+ Create')).tap();
      await element(by.id('plan-content-input')).replaceText('Work Meeting');
      await element(by.id('start-time-input')).replaceText('2025-12-29 10:00');
      await element(by.id('end-time-input')).replaceText('2025-12-29 11:00');
      await element(by.text('Create')).tap();

      await element(by.text('+ Create')).tap();
      await element(by.id('plan-content-input')).replaceText('Doctor Appointment');
      await element(by.id('start-time-input')).replaceText('2025-12-30 14:00');
      await element(by.id('end-time-input')).replaceText('2025-12-30 15:00');
      await element(by.text('Create')).tap();

      await element(by.text('+ Create')).tap();
      await element(by.id('plan-content-input')).replaceText('Personal Shopping');
      await element(by.id('start-time-input')).replaceText('2025-12-31 16:00');
      await element(by.id('end-time-input')).replaceText('2025-12-31 17:00');
      await element(by.text('Create')).tap();
    });

    it('should search for plans by content', async () => {
      await waitFor(element(by.text('My Plans')))
        .toBeVisible()
        .withTimeout(3000);

      await waitFor(element(by.text('Work Meeting')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.id('search-input')).replaceText('Doctor');

      await waitFor(element(by.text('Doctor Appointment')))
        .toBeVisible()
        .withTimeout(2000);

      await expect(element(by.text('Work Meeting'))).toBeNotVisible();
      await expect(element(by.text('Personal Shopping'))).toBeNotVisible();
    });

    it('should filter plans by status', async () => {
      await element(by.id('search-input')).clearText();

      await waitFor(element(by.text('Work Meeting')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('Filter')).tap();

      await waitFor(element(by.text('Filter Plans')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('Active')).tap();

      await waitFor(element(by.text('Work Meeting')))
        .toBeVisible()
        .withTimeout(2000);

      await expect(element(by.text('Doctor Appointment'))).toBeNotVisible();
      await expect(element(by.text('Personal Shopping'))).toBeNotVisible();
    });

    it('should sort plans by different criteria', async () => {
      await element(by.text('Filter')).tap();

      await waitFor(element(by.text('Filter Plans')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('All Plans')).tap();

      await element(by.text('Start Time ↓')).tap();

      await waitFor(element(by.text('Sort Plans')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('End Time')).tap();

      await waitFor(element(by.text('Descending')).tap())
        .toBeVisible()
        .withTimeout(1000);

      await element(by.text('Descending')).tap();

      await element(by.text('Close')).tap();

      await waitFor(element(by.text('End Time ↓')))
        .toBeVisible()
        .withTimeout(2000);
    });

    it('should refresh plans by pulling down', async () => {
      await element(by.id('plan-list')).swipe('down');

      await waitFor(element(by.text('Work Meeting')))
        .toBeVisible()
        .withTimeout(3000);
    });
  });

  describe('Plan Status Updates', () => {
    beforeEach(async () => {
      await element(by.text('+ Create')).tap();
      await element(by.id('plan-content-input')).replaceText('Status Test Plan');
      await element(by.id('start-time-input')).replaceText('2025-12-29 10:00');
      await element(by.id('end-time-input')).replaceText('2025-12-29 11:00');
      await element(by.text('Create')).tap();

      await waitFor(element(by.text('Status Test Plan')))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should update plan status from active to completed', async () => {
      await waitFor(element(by.text('Active')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('Mark Complete')).tap();

      await waitFor(element(by.text('Completed')))
        .toBeVisible()
        .withTimeout(2000);

      await expect(element(by.text('Mark Active'))).toBeVisible();
    });

    it('should update plan status from completed to active', async () => {
      await element(by.text('Mark Complete')).tap();

      await waitFor(element(by.text('Completed')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('Mark Active')).tap();

      await waitFor(element(by.text('Active')))
        .toBeVisible()
        .withTimeout(2000);

      await expect(element(by.text('Mark Complete'))).toBeVisible();
    });
  });

  describe('Swipe to Delete Flow', () => {
    beforeEach(async () => {
      await element(by.text('+ Create')).tap();
      await element(by.id('plan-content-input')).replaceText('Delete Test Plan');
      await element(by.id('start-time-input')).replaceText('2025-12-29 10:00');
      await element(by.id('end-time-input')).replaceText('2025-12-29 11:00');
      await element(by.text('Create')).tap();

      await waitFor(element(by.text('Delete Test Plan')))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should show delete confirmation when swiping', async () => {
      await element(by.text('Delete Test Plan')).swipe('left');

      await waitFor(element(by.text('Delete')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('Cancel')).tap();

      await waitFor(element(by.text('Delete Test Plan')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('Delete Test Plan')).swipe('left');

      await waitFor(element(by.text('Delete')))
        .toBeVisible()
        .withTimeout(2000);

      await element(by.text('Delete')).tap();

      await waitFor(element(by.text('No plans yet. Create your first plan!')))
        .toBeVisible()
        .withTimeout(3000);
    });
  });

  describe('Navigation Flow', () => {
    it('should navigate from plan list to create plan', async () => {
      await element(by.text('+ Create')).tap();

      await waitFor(element(by.text('Create Plan')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.text('Cancel')).tap();

      await waitFor(element(by.text('My Plans')))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should navigate from plan list to edit plan', async () => {
      await element(by.text('+ Create')).tap();
      await element(by.id('plan-content-input')).replaceText('Navigation Test');
      await element(by.id('start-time-input')).replaceText('2025-12-29 10:00');
      await element(by.id('end-time-input')).replaceText('2025-12-29 11:00');
      await element(by.text('Create')).tap();

      await waitFor(element(by.text('Navigation Test')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.text('Navigation Test')).tap();

      await waitFor(element(by.text('Edit Plan')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.text('Cancel')).tap();

      await waitFor(element(by.text('My Plans')))
        .toBeVisible()
        .withTimeout(3000);
    });
  });

  describe('Error Handling', () => {
    it('should handle empty plan list', async () => {
      await waitFor(element(by.text('My Plans')))
        .toBeVisible()
        .withTimeout(3000);

      await expect(element(by.text('No plans yet. Create your first plan!'))).toBeVisible();
    });

    it('should show loading state while fetching plans', async () => {
      await element(by.text('+ Create')).tap();
      await element(by.id('plan-content-input')).replaceText('Loading Test');
      await element(by.id('start-time-input')).replaceText('2025-12-29 10:00');
      await element(by.id('end-time-input')).replaceText('2025-12-29 11:00');

      await device.reloadReactNative();

      await waitFor(element(by.text('My Plans')))
        .toBeVisible()
        .withTimeout(3000);

      await waitFor(element(by.text('Loading...')))
        .toBeVisible()
        .withTimeout(2000);

      await waitFor(element(by.text('Loading...')))
        .toBeNotVisible()
        .withTimeout(5000);
    });
  });
});
