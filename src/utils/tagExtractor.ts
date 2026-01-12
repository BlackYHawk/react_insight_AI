/**
 * Extracts tags from transcribed voice text
 * Identifies categories, keywords, and context for plan classification
 */

export interface ExtractedTag {
  name: string;
  confidence: number;
  category: 'work' | 'personal' | 'health' | 'education' | 'shopping' | 'other';
  source: 'keyword' | 'context' | 'explicit';
}

export interface TagExtractionResult {
  tags: ExtractedTag[];
  confidence: number;
  rawText: string;
  extractedKeywords: string[];
}

/**
 * Tag extraction patterns and keywords
 */
const TAG_KEYWORDS: { [key: string]: { category: ExtractedTag['category']; keywords: string[]; weight: number } } = {
  work: {
    category: 'work',
    keywords: [
      // English
      'meeting', 'conference', 'call', 'project', 'task', 'deadline', 'office', 'work', 'business',
      'client', 'presentation', 'review', 'sync', 'standup', 'planning', 'review',
      // Chinese
      '会议', '工作', '项目', '任务', 'deadline', '办公室', '商务', '客户', '演示', '汇报', '同步',
      '站会', '计划', '审查', '上班', '出差', '加班', '面试', '培训', '讨论', '合作', '开发',
    ],
    weight: 1.0,
  },
  personal: {
    category: 'personal',
    keywords: [
      // English
      'family', 'friend', 'birthday', 'party', 'visit', 'travel', 'vacation', 'rest', 'relax',
      // Chinese
      '家庭', '朋友', '生日', '聚会', '拜访', '旅行', '度假', '休息', '放松', '约会', '聚餐',
      '探亲', '串门', '娱乐', '游戏', '电影', '读书', '睡觉', '陪伴家人',
    ],
    weight: 1.0,
  },
  health: {
    category: 'health',
    keywords: [
      // English
      'doctor', 'hospital', 'medicine', 'exercise', 'gym', 'workout', 'run', 'yoga', 'health', 'checkup',
      // Chinese
      '医生', '医院', '药', '锻炼', '健身', '运动', '跑步', '瑜伽', '健康', '体检', '看病',
      '打针', '吃药', '复查', '手术', '治疗', '体检', '牙医', '眼科', '按摩', '针灸',
    ],
    weight: 1.0,
  },
  education: {
    category: 'education',
    keywords: [
      // English
      'study', 'class', 'course', 'school', 'university', 'exam', 'homework', 'learn', 'teacher',
      // Chinese
      '学习', '课程', '学校', '大学', '考试', '作业', '老师', '上课', '补课', '辅导',
      '培训', '讲座', '研讨', '论文', '答辩', '实验', '实习', '自习', '复习',
    ],
    weight: 1.0,
  },
  shopping: {
    category: 'shopping',
    keywords: [
      // English
      'buy', 'purchase', 'shop', 'store', 'market', 'supermarket', 'mall', 'order', 'delivery',
      // Chinese
      '买', '购物', '商店', '超市', '市场', '商场', '下单', '快递', '取快递', '淘宝',
      '京东', '外卖', '买菜', '买衣服', '买鞋', '买书', '买礼物', '退货', '换货',
    ],
    weight: 1.0,
  },
};

/**
 * Contextual patterns for tag inference
 */
const CONTEXT_PATTERNS = [
  {
    pattern: /(urgent|紧急|重要|马上|立即|尽快)/,
    tag: 'urgent',
    category: 'other' as ExtractedTag['category'],
    confidence: 0.8,
  },
  {
    pattern: /(morning|上午|早上|早晨)/,
    tag: 'morning',
    category: 'other' as ExtractedTag['category'],
    confidence: 0.7,
  },
  {
    pattern: /(afternoon|下午)/,
    tag: 'afternoon',
    category: 'other' as ExtractedTag['category'],
    confidence: 0.7,
  },
  {
    pattern: /(evening|晚上|夜间)/,
    tag: 'evening',
    category: 'other' as ExtractedTag['category'],
    confidence: 0.7,
  },
  {
    pattern: /(weekly|每周|周会|周报)/,
    tag: 'weekly',
    category: 'work' as ExtractedTag['category'],
    confidence: 0.75,
  },
  {
    pattern: /(monthly|每月|月报|月底)/,
    tag: 'monthly',
    category: 'work' as ExtractedTag['category'],
    confidence: 0.75,
  },
];

/**
 * Extract tags from transcribed text
 * @param text - Transcribed text from voice
 * @param existingTags - Optional list of existing tags for reference
 * @returns Tag extraction result
 */
export function extractTags(text: string, existingTags: string[] = []): TagExtractionResult {
  const result: TagExtractionResult = {
    tags: [],
    confidence: 0,
    rawText: text,
    extractedKeywords: [],
  };

  try {
    const lowerText = text.toLowerCase();

    // Extract keyword-based tags
    for (const [categoryName, categoryInfo] of Object.entries(TAG_KEYWORDS)) {
      let categoryScore = 0;

      for (const keyword of categoryInfo.keywords) {
        if (lowerText.includes(keyword.toLowerCase())) {
          categoryScore += categoryInfo.weight;
          result.extractedKeywords.push(keyword);
        }
      }

      // If category score is above threshold, add as tag
      if (categoryScore > 0.5) {
        const tag: ExtractedTag = {
          name: categoryName,
          category: categoryInfo.category,
          confidence: Math.min(categoryScore / categoryInfo.keywords.length, 1.0),
          source: 'keyword',
        };
        result.tags.push(tag);
      }
    }

    // Extract contextual tags
    for (const contextPattern of CONTEXT_PATTERNS) {
      if (contextPattern.pattern.test(lowerText)) {
        const tag: ExtractedTag = {
          name: contextPattern.tag,
          category: contextPattern.category,
          confidence: contextPattern.confidence,
          source: 'context',
        };
        result.tags.push(tag);
      }
    }

    // Remove duplicates and sort by confidence
    result.tags = deduplicateTags(result.tags);

    // Calculate overall confidence
    if (result.tags.length > 0) {
      result.confidence = result.tags.reduce((sum, tag) => sum + tag.confidence, 0) / result.tags.length;
    }

    // Check against existing tags
    if (existingTags.length > 0) {
      result.tags = result.tags.map(tag => {
        if (existingTags.includes(tag.name)) {
          return { ...tag, confidence: Math.min(tag.confidence + 0.1, 1.0), source: 'explicit' as const };
        }
        return tag;
      });
    }

    console.log(`Extracted ${result.tags.length} tags from text`);
  } catch (error) {
    console.error('Tag extraction failed:', error);
  }

  return result;
}

/**
 * Remove duplicate tags and merge similar ones
 */
function deduplicateTags(tags: ExtractedTag[]): ExtractedTag[] {
  const tagMap = new Map<string, ExtractedTag>();

  for (const tag of tags) {
    const existing = tagMap.get(tag.name);
    if (!existing) {
      tagMap.set(tag.name, tag);
    } else {
      // Merge: keep the higher confidence
      tagMap.set(tag.name, existing.confidence > tag.confidence ? existing : tag);
    }
  }

  return Array.from(tagMap.values()).sort((a, b) => b.confidence - a.confidence);
}

/**
 * Suggest popular tags based on usage
 * @param text - Transcribed text
 * @param tagHistory - Historical tag usage
 * @returns Suggested tags
 */
export function suggestTags(text: string, tagHistory: { [tagName: string]: number }): string[] {
  const suggestions: string[] = [];
  const lowerText = text.toLowerCase();

  // Suggest based on historical usage
  Object.entries(tagHistory)
    .sort(([, a], [, b]) => b - a) // Sort by usage count
    .slice(0, 5) // Top 5 most used
    .forEach(([tagName, count]) => {
      // If tag keyword appears in text, suggest it
      const tagKeyword = tagName.toLowerCase();
      if (lowerText.includes(tagKeyword) && count > 2) {
        suggestions.push(tagName);
      }
    });

  return suggestions;
}

/**
 * Get all available tags from the system
 * @returns List of all possible tags
 */
export function getAvailableTags(): string[] {
  const tags: string[] = [];

  // Add category names
  Object.keys(TAG_KEYWORDS).forEach(category => {
    tags.push(category);
  });

  // Add contextual tags
  CONTEXT_PATTERNS.forEach(pattern => {
    tags.push(pattern.tag);
  });

  return [...new Set(tags)].sort();
}

/**
 * Validate if a tag is valid
 * @param tagName - Tag name to validate
 * @returns True if valid
 */
export function isValidTag(tagName: string): boolean {
  if (!tagName || tagName.trim().length === 0) {
    return false;
  }

  if (tagName.length > 50) {
    return false;
  }

  // Check against available tags
  const availableTags = getAvailableTags();
  return availableTags.includes(tagName.toLowerCase());
}

/**
 * Normalize tag name
 * @param tagName - Raw tag name
 * @returns Normalized tag name
 */
export function normalizeTag(tagName: string): string {
  return tagName.trim().toLowerCase();
}
