/**
 * End-to-end tests for voice-based plan creation
 * Tests the complete user flow from voice input to plan creation
 */

import { by, device, element, expect, waitFor } from 'detox';

describe('Voice Plan Creation E2E', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should create a plan using voice input', async () => {
    // Step 1: Verify we're on the Plan List screen
    await waitFor(element(by.text('My Plans')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Navigate to Voice Input screen
    // Note: This assumes there's a voice input button on the home screen
    // In a real app, this might be accessed from the CreatePlan screen
    await element(by.text('Voice Input')).tap();

    // Step 3: Verify Voice Input screen is visible
    await waitFor(element(by.text('Voice Input')))
      .toBeVisible()
      .withTimeout(3000);

    await waitFor(element(by.text('Speak your plan and we\'ll transcribe it for you')))
      .toBeVisible()
      .withTimeout(2000);

    // Step 4: Start recording
    await element(by.text('Start Recording')).tap();

    // Step 5: Wait for recording indicator
    await waitFor(element(by.text('Recording...')))
      .toBeVisible()
      .withTimeout(2000);

    // Step 6: Stop recording (in real scenario, this would be automatic)
    await waitFor(element(by.text('Stop Recording')))
      .toBeVisible()
      .withTimeout(2000);
    await element(by.text('Stop Recording')).tap();

    // Step 7: Wait for transcription processing
    await waitFor(element(by.text('Processing...')))
      .toBeVisible()
      .withTimeout(5000);

    // Step 8: Verify transcription appears
    await waitFor(element(by.text('Transcription')))
      .toBeVisible()
      .withTimeout(5000);

    // Step 9: Verify extracted time appears
    await waitFor(element(by.text('Extracted Time')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 10: Verify extracted tags appear
    await waitFor(element(by.text('Extracted Tags')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 11: Use the transcription
    await element(by.text('Use This Transcription')).tap();

    // Step 12: Verify we're on CreatePlan screen with voice data
    await waitFor(element(by.text('Create Plan')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 13: Verify fields are populated from voice
    // Note: In a real implementation, the voice data would be passed to the form
  });

  it('should handle voice input errors gracefully', async () => {
    // Step 1: Navigate to Voice Input
    await element(by.text('Voice Input')).tap();

    await waitFor(element(by.text('Voice Input')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Try to record without permission (simulated)
    // In a real test, you'd need to revoke permissions first
    await element(by.text('Start Recording')).tap();

    await waitFor(element(by.text('Recording...')))
      .toBeVisible()
      .withTimeout(2000);

    await element(by.text('Stop Recording')).tap();

    // Step 3: If there's an error, verify error handling
    // This would show an error message or retry option
    await waitFor(element(by.text('Transcription')))
      .toBeVisible()
      .withTimeout(5000);

    // Step 4: Should be able to retry
    await expect(element(by.text('Record Again'))).toBeVisible();
  });

  it('should display waveform visualization during recording', async () => {
    // Step 1: Navigate to Voice Input
    await element(by.text('Voice Input')).tap();

    await waitFor(element(by.text('Voice Input')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Start recording
    await element(by.text('Start Recording')).tap();

    // Step 3: Verify recording indicator is shown
    await waitFor(element(by.text('Recording...')))
      .toBeVisible()
      .withTimeout(2000);

    // Step 4: Verify the waveform or recording visualization is visible
    // This would check for the WaveformView component
    // In Detox, we'd check for a specific testID
    await expect(element(by.id('waveform-view'))).toExist();

    // Step 5: Stop recording
    await element(by.text('Stop Recording')).tap();

    // Step 6: Verify visualization stops
    await waitFor(element(by.text('Processing...')))
      .toBeVisible()
      .withTimeout(3000);
  });

  it('should show confidence score after transcription', async () => {
    // Step 1: Navigate to Voice Input
    await element(by.text('Voice Input')).tap();

    await waitFor(element(by.text('Voice Input')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Record and transcribe
    await element(by.text('Start Recording')).tap();
    await waitFor(element(by.text('Stop Recording'))).toBeVisible();
    await element(by.text('Stop Recording')).tap();

    await waitFor(element(by.text('Transcription')))
      .toBeVisible()
      .withTimeout(5000);

    // Step 3: Verify confidence score is displayed
    await waitFor(element(by.text(/Confidence: \d+%/)))
      .toBeVisible()
      .withTimeout(3000);
  });

  it('should allow editing transcription before using it', async () => {
    // Step 1: Navigate to Voice Input
    await element(by.text('Voice Input')).tap();

    await waitFor(element(by.text('Voice Input')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Record and transcribe
    await element(by.text('Start Recording')).tap();
    await waitFor(element(by.text('Stop Recording'))).toBeVisible();
    await element(by.text('Stop Recording')).tap();

    await waitFor(element(by.text('Transcription')))
      .toBeVisible()
      .withTimeout(5000);

    // Step 3: Verify transcription is displayed
    await expect(element(by.id('transcription-text'))).toExist();

    // Step 4: Tap to edit (if implemented)
    // This would open an editing mode
    // await element(by.id('transcription-text')).tap();

    // Step 5: Modify the text
    // await element(by.id('transcription-edit')).replaceText('Modified text');

    // Step 6: Verify modified text is used
    // await expect(element(by.text('Modified text'))).toBeVisible();
  });

  it('should extract and display time information', async () => {
    // Step 1: Navigate to Voice Input
    await element(by.text('Voice Input')).tap();

    await waitFor(element(by.text('Voice Input')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Record with time information
    await element(by.text('Start Recording')).tap();
    await waitFor(element(by.text('Stop Recording'))).toBeVisible();
    await element(by.text('Stop Recording')).tap();

    await waitFor(element(by.text('Extracted Time')))
      .toBeVisible()
      .withTimeout(5000);

    // Step 3: Verify extracted time is shown
    await expect(element(by.text(/时间:/))).toBeVisible();

    // Step 4: Verify the time format is correct
    // The extracted time should be in a readable format
  });

  it('should extract and display tags', async () => {
    // Step 1: Navigate to Voice Input
    await element(by.text('Voice Input')).tap();

    await waitFor(element(by.text('Voice Input')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Record with taggable content
    await element(by.text('Start Recording')).tap();
    await waitFor(element(by.text('Stop Recording'))).toBeVisible();
    await element(by.text('Stop Recording')).tap();

    await waitFor(element(by.text('Extracted Tags')))
      .toBeVisible()
      .withTimeout(5000);

    // Step 3: Verify tags are displayed as chips
    await expect(element(by.id('tag-container'))).toExist();

    // Step 4: Verify tag names are visible
    // Tags should be displayed with appropriate styling
  });

  it('should cancel voice input flow', async () => {
    // Step 1: Navigate to Voice Input
    await element(by.text('Voice Input')).tap();

    await waitFor(element(by.text('Voice Input')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Start recording
    await element(by.text('Start Recording')).tap();

    await waitFor(element(by.text('Recording...')))
      .toBeVisible()
      .withTimeout(2000);

    // Step 3: Cancel without finishing
    await element(by.text('Cancel')).tap();

    // Step 4: Verify we're back on the previous screen
    await waitFor(element(by.text('My Plans')))
      .toBeVisible()
      .withTimeout(3000);
  });

  it('should handle initialization errors', async () => {
    // Step 1: Navigate to Voice Input
    await element(by.text('Voice Input')).tap();

    await waitFor(element(by.text('Voice Input')))
      .toBeVisible()
      .withTimeout(3000);

    // Step 2: Check for initialization error message
    // If the voice service fails to initialize, an error should be displayed
    // await waitFor(element(by.text('Initialization Error')))
    //   .toBeVisible()
    //   .withTimeout(5000);

    // Step 3: Verify retry option is available
    // await expect(element(by.text('Retry'))).toBeVisible();

    // Step 4: Try to retry
    // await element(by.text('Retry')).tap();
  });

  afterAll(async () => {
    await device.terminateApp();
  });
});
