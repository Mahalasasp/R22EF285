import { logger } from './logger';

export interface UrlMapping {
  id: string;
  originalUrl: string;
  shortCode: string;
  createdAt: Date;
  clickCount: number;
  lastClicked?: Date;
}

class UrlStorage {
  private readonly storageKey = 'url_mappings';
  private mappings: Map<string, UrlMapping> = new Map();

  constructor() {
    this.loadMappings();
  }

  private loadMappings(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const data = JSON.parse(stored);
        this.mappings = new Map(
          data.map((mapping: any) => [
            mapping.shortCode,
            {
              ...mapping,
              createdAt: new Date(mapping.createdAt),
              lastClicked: mapping.lastClicked ? new Date(mapping.lastClicked) : undefined
            }
          ])
        );
      }
    } catch (error) {
      logger.error('Failed to load URL mappings', { error });
      this.mappings = new Map();
    }
  }

  private saveMappings(): void {
    try {
      const data = Array.from(this.mappings.values());
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      logger.error('Failed to save URL mappings', { error });
    }
  }

  generateShortCode(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Ensure uniqueness
    if (this.mappings.has(result)) {
      return this.generateShortCode();
    }
    
    return result;
  }

  createShortUrl(originalUrl: string): UrlMapping {
    // Validate URL
    try {
      new URL(originalUrl);
    } catch {
      throw new Error('Invalid URL provided');
    }

    const shortCode = this.generateShortCode();
    const mapping: UrlMapping = {
      id: Math.random().toString(36).substring(2, 9),
      originalUrl,
      shortCode,
      createdAt: new Date(),
      clickCount: 0
    };

    this.mappings.set(shortCode, mapping);
    this.saveMappings();

    logger.success('Short URL created', { 
      shortCode, 
      originalUrl: originalUrl.substring(0, 50) + (originalUrl.length > 50 ? '...' : '')
    });

    return mapping;
  }

  getMapping(shortCode: string): UrlMapping | null {
    return this.mappings.get(shortCode) || null;
  }

  incrementClickCount(shortCode: string): void {
    const mapping = this.mappings.get(shortCode);
    if (mapping) {
      mapping.clickCount++;
      mapping.lastClicked = new Date();
      this.mappings.set(shortCode, mapping);
      this.saveMappings();

      logger.info('URL click tracked', { 
        shortCode, 
        clickCount: mapping.clickCount 
      });
    }
  }

  getAllMappings(): UrlMapping[] {
    return Array.from(this.mappings.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  deleteMapping(shortCode: string): boolean {
    const exists = this.mappings.has(shortCode);
    if (exists) {
      this.mappings.delete(shortCode);
      this.saveMappings();
      logger.info('Short URL deleted', { shortCode });
    }
    return exists;
  }
}

export const urlStorage = new UrlStorage();