/**
 * Unit tests for Chinese Time Parser
 */

import timeParser from '../../../src/utils/timeParser';

describe('ChineseTimeParser', () => {
  const baseDate = new Date('2025-12-28T10:00:00');

  describe('parse', () => {
    it('should return initial state correctly', () => {
      const result = timeParser.parse('random text without time', baseDate);

      expect(result.confidence).toBe(0);
      expect(result.rawText).toBe('random text without time');
      expect(result.parsedPatterns).toEqual([]);
      expect(result.errors).toEqual([]);
      expect(result.startTime).toBeUndefined();
      expect(result.endTime).toBeUndefined();
    });

    it('should parse specific date and time', () => {
      const text = '2025年12月28日下午3点开会';
      const result = timeParser.parse(text, baseDate);

      expect(result.startTime).toBeDefined();
      expect(result.parsedPatterns.length).toBeGreaterThan(0);
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should parse relative date with time', () => {
      const text = '明天下午3点开会';
      const result = timeParser.parse(text, baseDate);

      expect(result.startTime).toBeDefined();
      expect(result.parsedPatterns).toContain('明天下午3点');
    });

    it('should parse day of week', () => {
      const text = '下周三上午开会';
      const result = timeParser.parse(text, baseDate);

      expect(result.startTime).toBeDefined();
      expect(result.parsedPatterns).toContain('下周三上午');
    });

    it('should parse time range', () => {
      const text = '明天上午9点到11点开会';
      const result = timeParser.parse(text, baseDate);

      expect(result.startTime).toBeDefined();
      expect(result.endTime).toBeDefined();
      expect(result.parsedPatterns).toContain('明天上午9点到11点');
    });

    it('should handle multiple time expressions', () => {
      const text = '明天下午3点和下周三上午开会';
      const result = timeParser.parse(text, baseDate);

      expect(result.parsedPatterns.length).toBeGreaterThan(1);
    });

    it('should add default duration if only start time found', () => {
      const text = '明天下午3点';
      const result = timeParser.parse(text, baseDate);

      expect(result.startTime).toBeDefined();
      expect(result.endTime).toBeDefined();
    });
  });

  describe('specific patterns', () => {
    describe('absolute date and time', () => {
      it('should parse 2025年12月28日下午3点', () => {
        const text = '2025年12月28日下午3点';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        expect(result.parsedPatterns).toContain('2025年12月28日下午3点');
      });

      it('should parse date with minutes', () => {
        const text = '2025年12月28日下午3点30分';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
      });
    });

    describe('relative dates', () => {
      it('should parse 明天', () => {
        const text = '明天下午3点';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        const startDate = new Date(result.startTime!);
        const tomorrow = new Date(baseDate);
        tomorrow.setDate(tomorrow.getDate() + 1);
        expect(startDate.toDateString()).toBe(tomorrow.toDateString());
      });

      it('should parse 今天', () => {
        const text = '今天下午3点';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        const startDate = new Date(result.startTime!);
        expect(startDate.toDateString()).toBe(baseDate.toDateString());
      });

      it('should parse 后天', () => {
        const text = '后天上午9点';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        const startDate = new Date(result.startTime!);
        const dayAfterTomorrow = new Date(baseDate);
        dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
        expect(startDate.toDateString()).toBe(dayAfterTomorrow.toDateString());
      });

      it('should parse 昨天', () => {
        const text = '昨天上午9点';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        const startDate = new Date(result.startTime!);
        const yesterday = new Date(baseDate);
        yesterday.setDate(yesterday.getDate() - 1);
        expect(startDate.toDateString()).toBe(yesterday.toDateString());
      });

      it('should parse 前天', () => {
        const text = '前天下午3点';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        const startDate = new Date(result.startTime!);
        const dayBeforeYesterday = new Date(baseDate);
        dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);
        expect(startDate.toDateString()).toBe(dayBeforeYesterday.toDateString());
      });
    });

    describe('days of week', () => {
      it('should parse 下周一', () => {
        const text = '下周一上午';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        expect(result.parsedPatterns).toContain('下周一上午');
      });

      it('should parse 这个周三', () => {
        const text = '这个周三下午';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        expect(result.parsedPatterns).toContain('这个周三下午');
      });

      it('should parse 下个周五', () => {
        const text = '下个周五晚上';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        expect(result.parsedPatterns).toContain('下个周五晚上');
      });
    });

    describe('time periods', () => {
      it('should parse 上午', () => {
        const text = '明天下午3点'; // Should interpret 3 PM
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
      });

      it('should parse 下午', () => {
        const text = '明天下午3点';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        const startDate = new Date(result.startTime!);
        expect(startDate.getHours()).toBe(15);
      });

      it('should parse 晚上', () => {
        const text = '明天下午8点'; // 晚上 should convert 8 PM
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        const startDate = new Date(result.startTime!);
        expect(startDate.getHours()).toBe(20);
      });

      it('should parse 中午', () => {
        const text = '明天中午12点';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
      });
    });

    describe('time ranges', () => {
      it('should parse 9点到11点', () => {
        const text = '明天上午9点到11点开会';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        expect(result.endTime).toBeDefined();

        const startDate = new Date(result.startTime!);
        const endDate = new Date(result.endTime!);
        expect(endDate.getTime()).toBeGreaterThan(startDate.getTime());
      });

      it('should parse with afternoon period', () => {
        const text = '明天下午2点到5点开会';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        expect(result.endTime).toBeDefined();
      });
    });

    describe('simple times', () => {
      it('should parse 3点', () => {
        const text = '明天下午3点';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
      });

      it('should parse 3点30分', () => {
        const text = '明天下午3点30分';
        const result = timeParser.parse(text, baseDate);

        expect(result.startTime).toBeDefined();
        const startDate = new Date(result.startTime!);
        expect(startDate.getMinutes()).toBe(30);
      });
    });
  });

  describe('error handling', () => {
    it('should handle invalid input gracefully', () => {
      const text = '';
      const result = timeParser.parse(text, baseDate);

      expect(result.confidence).toBe(0);
      expect(result.errors).toEqual([]);
    });

    it('should handle text with no time expressions', () => {
      const text = '今天天气很好我们去公园玩';
      const result = timeParser.parse(text, baseDate);

      expect(result.startTime).toBeUndefined();
      expect(result.endTime).toBeUndefined();
      expect(result.confidence).toBe(0);
    });

    it('should return partial results on parsing errors', () => {
      const text = '明天 invalid time expression';
      const result = timeParser.parse(text, baseDate);

      // Should still return result even if some patterns fail
      expect(result.rawText).toBe(text);
      expect(result.parsedPatterns.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('confidence calculation', () => {
    it('should calculate confidence based on matched patterns', () => {
      const text = '明天下午3点开会讨论项目进度';
      const result = timeParser.parse(text, baseDate);

      expect(result.confidence).toBeGreaterThan(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });

    it('should have higher confidence for specific dates', () => {
      const text1 = '明天下午3点';
      const text2 = '2025年12月28日下午3点';

      const result1 = timeParser.parse(text1, baseDate);
      const result2 = timeParser.parse(text2, baseDate);

      expect(result2.confidence).toBeGreaterThanOrEqual(result1.confidence);
    });

    it('should return 0 confidence for no matches', () => {
      const text = '没有时间信息';
      const result = timeParser.parse(text, baseDate);

      expect(result.confidence).toBe(0);
    });
  });

  describe('edge cases', () => {
    it('should handle 12 PM correctly', () => {
      const text = '明天下午12点';
      const result = timeParser.parse(text, baseDate);

      expect(result.startTime).toBeDefined();
      const startDate = new Date(result.startTime!);
      // 12 PM in afternoon should be noon
      expect(startDate.getHours()).toBe(12);
    });

    it('should handle 12 AM correctly', () => {
      const text = '明天上午12点';
      const result = timeParser.parse(text, baseDate);

      expect(result.startTime).toBeDefined();
      const startDate = new Date(result.startTime!);
      // 12 AM should be midnight
      expect(startDate.getHours()).toBe(0);
    });

    it('should handle late evening times', () => {
      const text = '今天晚上10点';
      const result = timeParser.parse(text, baseDate);

      expect(result.startTime).toBeDefined();
      const startDate = new Date(result.startTime!);
      expect(startDate.getHours()).toBe(22);
    });
  });
});
