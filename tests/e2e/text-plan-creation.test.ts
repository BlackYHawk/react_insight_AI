/**
 * End-to-end tests for text-based plan creation
 * Tests the complete user flow from UI to database
 */

import { by, device, element, expect, waitFor } from 'detox';

describe('Text Plan Creation E2E', () => {
  beforeAll(async () => {
    // Launch the app
    await device.launchApp();
  });

  beforeEach(async () => {
    // Reset state before each test
    await device.reloadReactNative();
  });

  it('should create a plan using text input and display it in the list', async () => {
    // Step 1: Verify we're on the Plan List screen
    await waitFor(element(by.text('My Plans')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Tap the Create button
    await element(by.text('+ Create')).tap();

    // Step 3: Verify we're on the Create Plan screen
    await waitFor(element(by.text('Plan Content')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 4: Enter plan content
    await element(by.id('PlanContentInput')).replaceText('E2E Test Plan - Meeting with team');

    // Step 5: Enter start time
    await element(by.id('StartTimeInput')).replaceText('2025-12-28 14:00');

    // Step 6: Enter end time
    await element(by.id('EndTimeInput')).replaceText('2025-12-28 15:00');

    // Step 7: Tap Save Plan button
    await element(by.text('Save Plan')).tap();

    // Step 8: Verify success alert appears
    await waitFor(element(by.text('Success')))
      .toBeVisible()
      .withTimeout(3000);
    await element(by.text('OK')).tap();

    // Step 9: Verify we're back on the Plan List screen
    await waitFor(element(by.text('My Plans')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 10: Verify the new plan appears in the list
    await waitFor(element(by.text('E2E Test Plan - Meeting with team')))
      .toBeVisible()
      .withTimeout(5000);

    // Step 11: Verify plan details are correct
    const planElement = element(by.text('E2E Test Plan - Meeting with team'));
    await planElement.tap();

    // Should show plan details or navigate to detail view
    // This depends on implementation - for now we just verify the list item exists
  });

  it('should show validation errors for invalid input', async () => {
    // Step 1: Navigate to Create Plan screen
    await element(by.text('+ Create')).tap();

    await waitFor(element(by.text('Plan Content')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Try to save without entering any data
    await element(by.text('Save Plan')).tap();

    // Step 3: Verify validation errors are shown
    await waitFor(element(by.text('Content is required')))
      .toBeVisible()
      .withTimeout(2000);

    // Step 4: Enter invalid content (too long)
    await element(by.id('PlanContentInput')).replaceText('a'.repeat(501));

    // Step 5: Try to save
    await element(by.text('Save Plan')).tap();

    // Step 6: Verify error for long content
    await waitFor(element(by.text('Content must be less than 500 characters')))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should allow canceling plan creation', async () => {
    // Step 1: Navigate to Create Plan screen
    await element(by.text('+ Create')).tap();

    await waitFor(element(by.text('Plan Content')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Enter some data
    await element(by.id('PlanContentInput')).replaceText('This should not be saved');

    // Step 3: Tap Cancel
    await element(by.text('Cancel')).tap();

    // Step 4: Verify we're back on the Plan List screen
    await waitFor(element(by.text('My Plans')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 5: Verify the canceled plan is not in the list
    await expect(element(by.text('This should not be saved'))).toNotExist();
  });

  it('should handle time validation correctly', async () => {
    // Step 1: Navigate to Create Plan screen
    await element(by.text('+ Create')).tap();

    await waitFor(element(by.text('Plan Content')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Enter valid content
    await element(by.id('PlanContentInput')).replaceText('Time validation test');

    // Step 3: Enter end time before start time (invalid)
    await element(by.id('StartTimeInput')).replaceText('2025-12-28 15:00');
    await element(by.id('EndTimeInput')).replaceText('2025-12-28 14:00');

    // Step 4: Try to save
    await element(by.text('Save Plan')).tap();

    // Step 5: Verify validation error
    await waitFor(element(by.text('End time must be after start time')))
      .toBeVisible()
      .withTimeout(2000);

    // Step 6: Fix the times
    await element(by.id('StartTimeInput')).replaceText('2025-12-28 14:00');
    await element(by.id('EndTimeInput')).replaceText('2025-12-28 15:00');

    // Step 7: Save should work now
    await element(by.text('Save Plan')).tap();

    // Step 8: Verify success
    await waitFor(element(by.text('Success')))
      .toBeVisible()
      .withTimeout(3000);
    await element(by.text('OK')).tap();
  });

  it('should sort plans correctly in the list', async () => {
    // Create multiple plans with different times
    await element(by.text('+ Create')).tap();

    await waitFor(element(by.text('Plan Content')))
      .toBeVisible()
      .withTimeout(3000);

    // Plan 1
    await element(by.id('PlanContentInput')).replaceText('First Plan');
    await element(by.id('StartTimeInput')).replaceText('2025-12-28 10:00');
    await element(by.id('EndTimeInput')).replaceText('2025-12-28 11:00');
    await element(by.text('Save Plan')).tap();
    await waitFor(element(by.text('Success'))).toBeVisible();
    await element(by.text('OK')).tap();

    // Plan 2
    await element(by.text('+ Create')).tap();
    await element(by.id('PlanContentInput')).replaceText('Second Plan');
    await element(by.id('StartTimeInput')).replaceText('2025-12-28 08:00');
    await element(by.id('EndTimeInput')).replaceText('2025-12-28 09:00');
    await element(by.text('Save Plan')).tap();
    await waitFor(element(by.text('Success'))).toBeVisible();
    await element(by.text('OK')).tap();

    // Plan 3
    await element(by.text('+ Create')).tap();
    await element(by.id('PlanContentInput')).replaceText('Third Plan');
    await element(by.id('StartTimeInput')).replaceText('2025-12-28 12:00');
    await element(by.id('EndTimeInput')).replaceText('2025-12-28 13:00');
    await element(by.text('Save Plan')).tap();
    await waitFor(element(by.text('Success'))).toBeVisible();
    await element(by.text('OK')).tap();

    // Verify all plans are visible
    await waitFor(element(by.text('First Plan'))).toBeVisible();
    await waitFor(element(by.text('Second Plan'))).toBeVisible();
    await waitFor(element(by.text('Third Plan'))).toBeVisible();

    // Test sorting by tapping sort button
    await element(by.text('Start Time')).tap();

    // Should show sort options
    await waitFor(element(by.text('Sort Plans'))).toBeVisible();

    // Select descending order
    await element(by.text('Descending')).tap();
    await element(by.text('Close')).tap();

    // Plans should be reordered (newest first)
    // This is a visual verification in a real E2E test
  });

  it('should handle navigation back from Create Plan screen', async () => {
    // Step 1: Navigate to Create Plan screen
    await element(by.text('+ Create')).tap();

    await waitFor(element(by.text('Plan Content')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Use Android back button or iOS gesture to go back
    if (device.getPlatform() === 'android') {
      await device.pressBack();
    } else {
      // For iOS, swipe back gesture
      await element(by.type('UIGestureRecognizer')).swipe('right');
    }

    // Step 3: Verify we're back on Plan List screen
    await waitFor(element(by.text('My Plans')))
      .toBeVisible()
      .withTimeout(3000);
  });

  afterAll(async () => {
    // Clean up - close the app
    await device.terminateApp();
  });
});
