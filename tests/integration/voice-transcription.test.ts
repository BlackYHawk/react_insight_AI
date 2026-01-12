/**
 * Integration tests for voice transcription workflow
 * Tests the integration between VoiceService, time parser, and tag extractor
 */

import voiceService from '../../src/services/VoiceService';
import timeParser from '../../src/utils/timeParser';
import { extractTags } from '../../src/utils/tagExtractor';

describe('Voice Transcription Integration', () => {
  beforeAll(async () => {
    // Initialize voice service
    try {
      await voiceService.initialize();
    } catch (error) {
      console.warn('VoiceService initialization failed in tests:', error);
    }
  });

  afterAll(async () => {
    // Clean up
    if (voiceService.isServiceInitialized()) {
      await voiceService.dispose();
    }
  });

  describe('Complete voice transcription flow', () => {
    it('should process Chinese speech with time and tags', async () => {
      // Simulate voice transcription result
      const mockTranscription = '明天下午三点开会讨论项目进度';
      const confidence = 0.95;

      // Step 1: Verify transcription
      expect(mockTranscription).toBeDefined();
      expect(mockTranscription.length).toBeGreaterThan(0);

      // Step 2: Extract time information
      const timeResult = timeParser.parse(mockTranscription);
      expect(timeResult.startTime).toBeDefined();
      expect(timeResult.confidence).toBeGreaterThan(0);
      expect(timeResult.parsedPatterns).toContain('明天下午三点');

      // Step 3: Extract tags
      const tagResult = extractTags(mockTranscription);
      expect(tagResult.tags.length).toBeGreaterThan(0);
      expect(tagResult.confidence).toBeGreaterThan(0);

      // Step 4: Verify extracted data
      const startDate = new Date(timeResult.startTime!);
      expect(startDate.getDate()).toBe(new Date().getDate() + 1); // Tomorrow

      // Step 5: Verify tag extraction
      const workTag = tagResult.tags.find(tag => tag.category === 'work');
      expect(workTag).toBeDefined();
    });

    it('should handle complex time expressions', async () => {
      const mockTranscription = '下周三上午9点到11点讨论产品规划';
      const timeResult = timeParser.parse(mockTranscription);

      expect(timeResult.startTime).toBeDefined();
      expect(timeResult.endTime).toBeDefined();

      const startDate = new Date(timeResult.startTime!);
      const endDate = new Date(timeResult.endTime!);

      expect(endDate.getTime()).toBeGreaterThan(startDate.getTime());
      expect(timeResult.parsedPatterns).toContain('下周三上午9点到11点');
    });

    it('should extract multiple tags from text', async () => {
      const mockTranscription = '明天下午参加商务会议讨论工作安排';
      const tagResult = extractTags(mockTranscription);

      expect(tagResult.tags.length).toBeGreaterThan(0);
      expect(tagResult.extractedKeywords.length).toBeGreaterThan(0);

      // Should extract work-related tags
      const workTag = tagResult.tags.find(tag => tag.category === 'work');
      expect(workTag).toBeDefined();
    });

    it('should handle mixed content with and without time', async () => {
      const mockTranscription = '今天天气很好我们去公园玩明天再开会';
      const timeResult = timeParser.parse(mockTranscription);

      // Should extract "今天" and "明天" but may not extract specific time
      expect(timeResult.parsedPatterns.length).toBeGreaterThan(0);
      expect(timeResult.confidence).toBeGreaterThanOrEqual(0);
    });

    it('should provide confidence scores for extraction', async () => {
      const mockTranscription = '2025年12月28日下午3点开会';
      const timeResult = timeParser.parse(mockTranscription);

      // More specific patterns should have higher confidence
      expect(timeResult.confidence).toBeGreaterThan(0.8);
      expect(timeResult.confidence).toBeLessThanOrEqual(1);
    });

    it('should handle time ranges correctly', async () => {
      const mockTranscription = '明天下午2点到5点在办公室工作';
      const timeResult = timeParser.parse(mockTranscription);

      expect(timeResult.startTime).toBeDefined();
      expect(timeResult.endTime).toBeDefined();

      const startDate = new Date(timeResult.startTime!);
      const endDate = new Date(timeResult.endTime!);

      // Should be 3 hours apart
      const durationMs = endDate.getTime() - startDate.getTime();
      const durationHours = durationMs / (1000 * 60 * 60);
      expect(Math.abs(durationHours - 3)).toBeLessThan(0.1);
    });

    it('should extract tags with contextual information', async () => {
      const mockTranscription = '明天去医院看病';
      const tagResult = extractTags(mockTranscription);

      const healthTag = tagResult.tags.find(tag => tag.category === 'health');
      expect(healthTag).toBeDefined();
      expect(healthTag!.confidence).toBeGreaterThan(0);
    });

    it('should handle relative date references', async () => {
      const mockTranscription = '后天上午9点开会';
      const timeResult = timeParser.parse(mockTranscription);

      expect(timeResult.startTime).toBeDefined();
      const startDate = new Date(timeResult.startTime!);
      const dayAfterTomorrow = new Date();
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

      expect(startDate.toDateString()).toBe(dayAfterTomorrow.toDateString());
    });

    it('should integrate all components for plan creation', async () => {
      const mockTranscription = '下周一上午10点参加培训课程学习新技术';
      const baseDate = new Date();

      // Extract transcription data
      const timeResult = timeParser.parse(mockTranscription, baseDate);
      const tagResult = extractTags(mockTranscription);

      // Compile data for plan creation
      const planData = {
        content: mockTranscription,
        startTime: timeResult.startTime,
        endTime: timeResult.endTime,
        tags: tagResult.tags.map(tag => tag.name),
        confidence: Math.min(timeResult.confidence, tagResult.confidence),
      };

      // Verify plan data
      expect(planData.content).toBe(mockTranscription);
      expect(planData.startTime).toBeDefined();
      expect(Array.isArray(planData.tags)).toBe(true);
      expect(planData.confidence).toBeGreaterThan(0);
      expect(planData.confidence).toBeLessThanOrEqual(1);

      // Should have extracted education/work related tags
      expect(planData.tags.length).toBeGreaterThan(0);
    });
  });

  describe('Error handling in integration', () => {
    it('should handle empty transcription gracefully', async () => {
      const emptyTranscription = '';

      const timeResult = timeParser.parse(emptyTranscription);
      const tagResult = extractTags(emptyTranscription);

      expect(timeResult.confidence).toBe(0);
      expect(tagResult.confidence).toBe(0);
      expect(timeResult.startTime).toBeUndefined();
      expect(tagResult.tags).toEqual([]);
    });

    it('should handle transcription with no time or tags', async () => {
      const randomText = '今天天气不错我们都很开心';

      const timeResult = timeParser.parse(randomText);
      const tagResult = extractTags(randomText);

      // May extract some tags but no time
      expect(timeResult.parsedPatterns.length).toBeGreaterThanOrEqual(0);
      expect(tagResult.tags.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle very long transcriptions', async () => {
      const longText = '明天下午3点开会讨论项目进度包括需求分析技术方案实施计划时间安排人员配置等详细内容';

      const timeResult = timeParser.parse(longText);
      const tagResult = extractTags(longText);

      expect(timeResult.startTime).toBeDefined();
      expect(tagResult.tags.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Performance', () => {
    it('should process transcription quickly', async () => {
      const mockTranscription = '明天下午3点开会讨论项目进度';
      const startTime = Date.now();

      timeParser.parse(mockTranscription);
      extractTags(mockTranscription);

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should complete within 100ms
      expect(duration).toBeLessThan(100);
    });
  });
});
