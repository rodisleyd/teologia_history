/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PassageCategory = 'relationships' | 'ethics' | 'courage' | 'choices' | 'wisdom' | 'forgiveness' | 'humility';

export interface PresetPassage {
  id: string;
  title: string;
  reference: string;
  category: PassageCategory;
  preview: string;
}

export interface BiblicalAnalysis {
  id?: string;
  reference: string;
  passageText: string;
  historicalContext: string;
  universalPrinciple: string;
  modernTale: string;
  focusArea?: string;
  characterTone?: string;
  createdAt: string;
}

export interface AnalyzeRequest {
  passage: string;
  customText?: string;
  focusArea?: string;
  characterTone?: string;
}
