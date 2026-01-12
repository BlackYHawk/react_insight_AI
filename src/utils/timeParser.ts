import {
  addDays,
  addHours,
  addMinutes,
  setHours,
  setMinutes,
  setSeconds,
  parseISO,
  format,
} from 'date-fns';

/**
 * Parses Chinese time expressions from voice transcription
 * Handles relative and absolute time references
 */

export interface ParsedTimeResult {
  startTime?: string;
  endTime?: string;
  confidence: number;
  rawText: string;
  parsedPatterns: string[];
  errors: string[];
}

export interface TimePattern {
  regex: RegExp;
  handler: (match: RegExpMatchArray, baseDate: Date) => { start: Date; end?: Date } | null;
  confidence: number;
}

/**
 * Chinese time expression parser
 * Supports:
 * - Absolute times: "下午3点", "2025年12月28日 14:30"
 * - Relative times: "明天上午", "下周三", "今天晚上"
 * - Time ranges: "明天上午9点到11点", "下周一到周三"
 */
export class ChineseTimeParser {
  private patterns: TimePattern[];

  constructor() {
    this.patterns = [
      // Specific date and time: "2025年12月28日下午3点"
      {
        regex: /(\d{4})年(\d{1,2})月(\d{1,2})日.*?(上午|下午|晚上|早上|中午|深夜)?(\d{1,2})点(?::(\d{1,2}))?/,
        handler: this.handleSpecificDateTime,
        confidence: 0.95,
      },
      // Relative date with time: "明天下午3点"
      {
        regex: /(明天|今天|后天|昨日|前天)(上午|下午|晚上|早上|中午|深夜)?(\d{1,2})点(?::(\d{1,2}))?/,
        handler: this.handleRelativeDateTime,
        confidence: 0.9,
      },
      // Day of week: "下周三上午"
      {
        regex: /(这个|下个|下|这)(周一|周二|周三|周四|周五|周六|周日|星期[一二三四五六日])(上午|下午|晚上|早上|中午|深夜)?/,
        handler: this.handleDayOfWeek,
        confidence: 0.85,
      },
      // Time only: "下午3点"
      {
        regex: /(上午|下午|晚上|早上|中午|深夜)(\d{1,2})点(?::(\d{1,2}))?/,
        handler: this.handleTimeOnly,
        confidence: 0.7,
      },
      // Duration: "明天上午9点到11点"
      {
        regex: /(明天|今天|后天|昨日|前天)?(上午|下午|晚上|早上|中午|深夜)?(\d{1,2})点到(\d{1,2})点/,
        handler: this.handleTimeRange,
        confidence: 0.88,
      },
      // Simple time: "3点"
      {
        regex: /(\d{1,2})点(?::(\d{1,2}))?/,
        handler: this.handleSimpleTime,
        confidence: 0.5,
      },
    ];
  }

  /**
   * Parse Chinese time expressions from text
   * @param text - Transcribed text containing time expressions
   * @param baseDate - Base date for relative calculations (defaults to now)
   * @returns Parsed time result
   */
  parse(text: string, baseDate: Date = new Date()): ParsedTimeResult {
    const result: ParsedTimeResult = {
      confidence: 0,
      rawText: text,
      parsedPatterns: [],
      errors: [],
    };

    try {
      let totalConfidence = 0;
      let matchCount = 0;

      // Try each pattern
      for (const pattern of this.patterns) {
        const matches = [...text.matchAll(pattern.regex)];

        for (const match of matches) {
          try {
            const parsed = pattern.handler(match, baseDate);
            if (parsed && parsed.start) {
              // Convert to ISO string
              const startISO = parsed.start.toISOString();
              result.startTime = startISO;

              if (parsed.end) {
                result.endTime = parsed.end.toISOString();
              }

              result.parsedPatterns.push(match[0]);
              totalConfidence += pattern.confidence;
              matchCount++;

              console.log(`Parsed time: ${match[0]} -> ${startISO}`);
            }
          } catch (error) {
            result.errors.push(`Failed to parse "${match[0]}": ${error}`);
          }
        }
      }

      // Calculate overall confidence
      if (matchCount > 0) {
        result.confidence = totalConfidence / matchCount;
      }

      // Default duration if only start time found
      if (result.startTime && !result.endTime) {
        const startDate = parseISO(result.startTime);
        result.endTime = addHours(startDate, 1).toISOString(); // Default 1 hour duration
      }
    } catch (error) {
      result.errors.push(`Parsing failed: ${error}`);
    }

    return result;
  }

  /**
   * Handle specific date and time pattern
   * Example: "2025年12月28日下午3点"
   */
  private handleSpecificDateTime = (
    match: RegExpMatchArray,
    baseDate: Date
  ): { start: Date; end?: Date } | null => {
    const [, year, month, day, period, hourStr, minuteStr] = match;
    const yearNum = parseInt(year, 10);
    const monthNum = parseInt(month, 10);
    const dayNum = parseInt(day, 10);
    let hourNum = parseInt(hourStr, 10);
    const minuteNum = minuteStr ? parseInt(minuteStr, 10) : 0;

    // Handle time period (上午/下午/晚上)
    if (period === '下午' && hourNum < 12) {
      hourNum += 12;
    } else if (period === '晚上' && hourNum < 12) {
      hourNum += 12;
    } else if (period === '上午' && hourNum === 12) {
      hourNum = 0;
    }

    const start = new Date(yearNum, monthNum - 1, dayNum, hourNum, minuteNum, 0, 0);
    return { start };
  };

  /**
   * Handle relative date with time
   * Example: "明天下午3点"
   */
  private handleRelativeDateTime = (
    match: RegExpMatchArray,
    baseDate: Date
  ): { start: Date; end?: Date } | null => {
    const [, dateWord, period, hourStr, minuteStr] = match;
    let targetDate = new Date(baseDate);

    // Calculate relative date
    switch (dateWord) {
      case '明天':
        targetDate = addDays(baseDate, 1);
        break;
      case '今天':
        targetDate = new Date(baseDate);
        break;
      case '后天':
        targetDate = addDays(baseDate, 2);
        break;
      case '昨日':
      case '昨天':
        targetDate = addDays(baseDate, -1);
        break;
      case '前天':
        targetDate = addDays(baseDate, -2);
        break;
    }

    let hourNum = parseInt(hourStr, 10);
    const minuteNum = minuteStr ? parseInt(minuteStr, 10) : 0;

    // Handle time period
    if (period === '下午' && hourNum < 12) {
      hourNum += 12;
    } else if (period === '晚上' && hourNum < 12) {
      hourNum += 12;
    } else if (period === '上午' && hourNum === 12) {
      hourNum = 0;
    } else if (!period && hourNum < 6) {
      // If no period and hour < 6, assume evening
      hourNum += 12;
    }

    const start = setSeconds(setMinutes(setHours(targetDate, hourNum), minuteNum), 0);
    return { start };
  };

  /**
   * Handle day of week pattern
   * Example: "下周三上午"
   */
  private handleDayOfWeek = (
    match: RegExpMatchArray,
    baseDate: Date
  ): { start: Date; end?: Date } | null => {
    const [, modifier, dayWord, period] = match;

    const dayMap: { [key: string]: number } = {
      '周一': 1,
      '周二': 2,
      '周三': 3,
      '周四': 4,
      '周五': 5,
      '周六': 6,
      '周日': 0,
      '星期日': 0,
    };

    const targetDay = dayMap[dayWord];
    if (targetDay === undefined) {
      return null;
    }

    let daysToAdd = 0;
    const currentDay = baseDate.getDay();

    if (modifier === '下' || modifier === '下个') {
      // Next week
      const daysUntilNextWeek = (7 - currentDay) + targetDay;
      daysToAdd = daysUntilNextWeek === 7 ? 7 : daysUntilNextWeek;
    } else if (modifier === '这个' || modifier === '这') {
      // This week
      const daysUntilTarget = (targetDay - currentDay + 7) % 7;
      daysToAdd = daysUntilTarget === 0 ? 0 : daysUntilTarget;
    }

    let targetDate = addDays(baseDate, daysToAdd);
    let hourNum = 9; // Default 9 AM

    // Handle time period
    if (period === '上午') {
      hourNum = 9;
    } else if (period === '下午') {
      hourNum = 14;
    } else if (period === '晚上') {
      hourNum = 19;
    } else if (period === '早上') {
      hourNum = 8;
    } else if (period === '中午') {
      hourNum = 12;
    }

    const start = setHours(targetDate, hourNum);
    return { start };
  };

  /**
   * Handle time only pattern
   * Example: "下午3点"
   */
  private handleTimeOnly = (
    match: RegExpMatchArray,
    baseDate: Date
  ): { start: Date; end?: Date } | null => {
    const [, period, hourStr, minuteStr] = match;
    let hourNum = parseInt(hourStr, 10);
    const minuteNum = minuteStr ? parseInt(minuteStr, 10) : 0;

    // Handle time period
    if (period === '下午' && hourNum < 12) {
      hourNum += 12;
    } else if (period === '晚上' && hourNum < 12) {
      hourNum += 12;
    } else if (period === '上午' && hourNum === 12) {
      hourNum = 0;
    }

    const start = setSeconds(setMinutes(setHours(baseDate, hourNum), minuteNum), 0);
    return { start };
  };

  /**
   * Handle time range pattern
   * Example: "明天上午9点到11点"
   */
  private handleTimeRange = (
    match: RegExpMatchArray,
    baseDate: Date
  ): { start: Date; end: Date } | null => {
    const [, dateWord, period, startHourStr, endHourStr] = match;

    let targetDate = new Date(baseDate);

    // Calculate relative date
    if (dateWord === '明天') {
      targetDate = addDays(baseDate, 1);
    } else if (dateWord === '今天') {
      targetDate = new Date(baseDate);
    }

    const startHourNum = parseInt(startHourStr, 10);
    const endHourNum = parseInt(endHourStr, 10);

    // Adjust hours based on period
    let adjustedStartHour = startHourNum;
    let adjustedEndHour = endHourNum;

    if (period === '下午' || period === '晚上') {
      if (startHourNum < 12) adjustedStartHour += 12;
      if (endHourNum < 12) adjustedEndHour += 12;
    }

    const start = setHours(targetDate, adjustedStartHour);
    const end = setHours(targetDate, adjustedEndHour);

    return { start, end };
  };

  /**
   * Handle simple time pattern
   * Example: "3点"
   */
  private handleSimpleTime = (
    match: RegExpMatchArray,
    baseDate: Date
  ): { start: Date; end?: Date } | null => {
    const [, hourStr, minuteStr] = match;
    const hourNum = parseInt(hourStr, 10);
    const minuteNum = minuteStr ? parseInt(minuteStr, 10) : 0;

    // Assume evening for times between 6-11, morning for 5-11
    let adjustedHour = hourNum;
    if (hourNum >= 6 && hourNum <= 11) {
      adjustedHour += 12;
    }

    const start = setSeconds(setMinutes(setHours(baseDate, adjustedHour), minuteNum), 0);
    return { start };
  };
}

// Export singleton instance
export default new ChineseTimeParser();
