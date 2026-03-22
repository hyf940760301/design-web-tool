import { Injectable, BadRequestException } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import {
  FABLibrary,
  FABCoreItem,
  BrandHouse,
  SellingPoint,
  CoreAdvantage,
  KSPGroup,
  RTBItem,
  CompetitorComparison,
} from '../../types';
import { winstonLogger } from '../../common/utils/logger';

const REQUIRED_SHEETS = ['FAB核心文档', 'Brand House', '卖点排序', '核心优势总结'] as const;

const FAB_CORE_HEADERS = [
  'Feature大类',
  'Feature小类',
  'Technology',
  'Specs参数',
  'Advantage',
  'Benefits',
  '优势等级',
] as const;

const SELLING_POINT_HEADERS = [
  '排序',
  '卖点',
  '核心论据',
  '对应用户痛点/需求',
  '差异化',
  '差异化理由',
  '需求',
  '需求理由',
  '数据',
  '数据理由',
  '综合',
  '类型',
  'VOC频次',
] as const;

const CORE_ADVANTAGE_HEADERS = [
  '#',
  '核心优势',
  '详细说明',
  '竞品对比（双面分析）',
] as const;

@Injectable()
export class FabParserService {
  parse(fileBuffer: Buffer, fileName: string, traceId: string): FABLibrary {
    try {
      const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
      this.validateSheetNames(workbook.SheetNames);

      const fabCore = this.parseFABCore(workbook.Sheets['FAB核心文档']);
      const brandHouse = this.parseBrandHouse(workbook.Sheets['Brand House']);
      const sellingPoints = this.parseSellingPoints(workbook.Sheets['卖点排序']);
      const coreAdvantages = this.parseCoreAdvantages(workbook.Sheets['核心优势总结']);

      const library: FABLibrary = {
        id: uuidv4(),
        fileName,
        createdAt: new Date().toISOString(),
        productName: brandHouse.productName,
        fabCore,
        brandHouse,
        sellingPoints,
        coreAdvantages,
      };

      winstonLogger.info('FAB file parsed successfully', { traceId });
      return library;
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      const message = error instanceof Error ? error.message : 'Unknown parse error';
      winstonLogger.error(`FAB parse error: ${message}`, { traceId });
      throw new BadRequestException(
        '请使用 FAB 营销工具生成的标准格式文件',
      );
    }
  }

  private validateSheetNames(sheetNames: string[]): void {
    for (const required of REQUIRED_SHEETS) {
      if (!sheetNames.includes(required)) {
        throw new BadRequestException(
          `缺少必要的工作表「${required}」，请使用 FAB 营销工具生成的标准格式文件`,
        );
      }
    }
  }

  private validateHeaders(
    sheet: XLSX.WorkSheet,
    expectedHeaders: readonly string[],
    headerRow: number,
    sheetName: string,
  ): void {
    const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
    for (let col = 0; col < expectedHeaders.length; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: headerRow, c: col });
      const cell = sheet[cellAddress];
      const cellValue = cell ? String(cell.v).trim() : '';
      if (cellValue !== expectedHeaders[col]) {
        throw new BadRequestException(
          `工作表「${sheetName}」第 ${headerRow + 1} 行第 ${col + 1} 列表头应为「${expectedHeaders[col]}」，实际为「${cellValue}」，请使用 FAB 营销工具生成的标准格式文件`,
        );
      }
    }
    void range;
  }

  private getCellValue(sheet: XLSX.WorkSheet, row: number, col: number): string {
    const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
    const cell = sheet[cellAddress];
    if (!cell) return '';
    return String(cell.v).trim();
  }

  private getSheetRowCount(sheet: XLSX.WorkSheet): number {
    const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
    return range.e.r + 1;
  }

  private parseFABCore(sheet: XLSX.WorkSheet): FABCoreItem[] {
    this.validateHeaders(sheet, FAB_CORE_HEADERS, 5, 'FAB核心文档');

    const rowCount = this.getSheetRowCount(sheet);
    const items: FABCoreItem[] = [];
    let lastFeatureCategory = '';

    for (let row = 6; row < rowCount; row++) {
      const featureCategory = this.getCellValue(sheet, row, 0) || lastFeatureCategory;
      const featureSubCategory = this.getCellValue(sheet, row, 1);

      if (!featureSubCategory && !this.getCellValue(sheet, row, 2)) continue;

      if (featureCategory) lastFeatureCategory = featureCategory;

      const advantageRaw = this.getCellValue(sheet, row, 4);
      const priorityRaw = this.getCellValue(sheet, row, 6);

      items.push({
        featureCategory,
        featureSubCategory,
        technology: this.getCellValue(sheet, row, 2),
        specs: this.getCellValue(sheet, row, 3),
        advantage: advantageRaw,
        advantageGrade: this.parseAdvantageGrade(advantageRaw),
        benefits: this.getCellValue(sheet, row, 5),
        priorityLevel: this.parsePriorityLevel(priorityRaw),
        priorityNote: priorityRaw,
      });
    }

    return items;
  }

  private parseAdvantageGrade(value: string): 'S' | 'A' | 'B' | 'C' {
    const upper = value.toUpperCase();
    if (upper.includes('S级') || upper.includes('S')) return 'S';
    if (upper.includes('A级') || upper.includes('A')) return 'A';
    if (upper.includes('B级') || upper.includes('B')) return 'B';
    return 'C';
  }

  private parsePriorityLevel(value: string): 'P0' | 'P1' | 'P2' | 'P3' {
    if (value.includes('P0')) return 'P0';
    if (value.includes('P1')) return 'P1';
    if (value.includes('P2')) return 'P2';
    return 'P3';
  }

  private parseBrandHouse(sheet: XLSX.WorkSheet): BrandHouse {
    const rowCount = this.getSheetRowCount(sheet);

    let productName = '';
    let positioning = '';
    let slogan = '';
    const competitors: CompetitorComparison[] = [];
    const kspGroups: KSPGroup[] = [];
    const rtbList: RTBItem[] = [];

    let currentKSPIndex = 0;
    let currentKSP: Partial<KSPGroup> | null = null;
    let inTargetAudience = false;
    let currentTA: Partial<KSPGroup['targetAudience']> = {};
    let inCompetitors = false;
    let inRTB = false;

    for (let row = 0; row < rowCount; row++) {
      const colA = this.getCellValue(sheet, row, 0);
      const colB = this.getCellValue(sheet, row, 1);
      const colC = this.getCellValue(sheet, row, 2);
      const labelLower = colA.toLowerCase();

      if (colA === '产品名称' || labelLower.includes('product name')) {
        productName = colB || colC || '';
        continue;
      }

      if (
        colA.includes('Positioning') ||
        colA.includes('产品定位') ||
        labelLower.includes('positioning')
      ) {
        positioning = colB || colC || '';
        continue;
      }

      if (colA === 'Slogan' || labelLower === 'slogan') {
        slogan = colB || colC || '';
        continue;
      }

      if (colA.includes('竞品对比')) {
        inCompetitors = true;
        inRTB = false;
        inTargetAudience = false;
        continue;
      }

      if (inCompetitors && colA && !colA.includes('KSP') && !colA.includes('RTB')) {
        competitors.push({ competitor: colA, comparison: colB || colC || '' });
        continue;
      }

      if (colA.includes('KSP')) {
        inCompetitors = false;
        inRTB = false;
        inTargetAudience = false;

        if (currentKSP) {
          if (inTargetAudience || Object.keys(currentTA).length > 0) {
            currentKSP.targetAudience = this.fillTargetAudience(currentTA);
            currentTA = {};
          }
          kspGroups.push(this.fillKSPGroup(currentKSPIndex, currentKSP));
        }

        currentKSPIndex++;
        currentKSP = { title: colB || colC || colA };
        continue;
      }

      if (currentKSP) {
        if (
          colA.toUpperCase().includes('RTB') &&
          !colA.includes('Reasons to Believe')
        ) {
          inTargetAudience = false;
          inRTB = true;
          inCompetitors = false;
          currentKSP.targetAudience = this.fillTargetAudience(currentTA);
          currentTA = {};
          kspGroups.push(this.fillKSPGroup(currentKSPIndex, currentKSP));
          currentKSP = null;
          if (colB || colC) {
            rtbList.push({ type: colA, content: colB || colC || '' });
          }
          continue;
        }

        if (colA.includes('Target Audience') || colA.includes('目标群体')) {
          inTargetAudience = true;
          if (colB || colC) {
            currentTA.group = colB || colC || '';
          }
          continue;
        }

        if (inTargetAudience) {
          if (colA.includes('人群画像') || colB?.includes('人群画像')) {
            currentTA.persona = colC || colB || '';
          } else if (colA.includes('使用场景') || colB?.includes('使用场景')) {
            currentTA.scenario = colC || colB || '';
          } else if (colA.includes('痛点') || colB?.includes('痛点')) {
            currentTA.painPoint = colC || colB || '';
          } else if (colA.includes('转化动机') || colB?.includes('转化动机')) {
            currentTA.conversionMotivation = colC || colB || '';
          } else if (colA.includes('转化顾虑') || colB?.includes('转化顾虑')) {
            currentTA.conversionConcern = colC || colB || '';
          } else if (
            colA.includes('Reasons to Believe') ||
            colB?.includes('Reasons to Believe')
          ) {
            currentTA.reasonsToBelieve = colC || colB || '';
          } else if (colA || colB) {
            if (
              colA.includes('目标群体') ||
              colB?.includes('目标群体')
            ) {
              currentTA.group = colC || colB || '';
            }
          }
          continue;
        }

        if (colA.includes('卖点文案') || colB?.includes('卖点文案')) {
          currentKSP.description = colC || colB || '';
        } else if (colA.includes('用户痛点') || colB?.includes('用户痛点')) {
          currentKSP.userPainPoint = colC || colB || '';
        } else if (colA.includes('竞品短板') || colB?.includes('竞品短板')) {
          currentKSP.competitorWeakness = colC || colB || '';
        } else if (
          colA.includes('VOC') ||
          colB?.includes('VOC') ||
          colA.includes('证据')
        ) {
          currentKSP.vocEvidence = colC || colB || '';
        }
        continue;
      }

      if (colA.toUpperCase().includes('RTB')) {
        inRTB = true;
        inCompetitors = false;
        if (colB || colC) {
          rtbList.push({ type: colA, content: colB || colC || '' });
        }
        continue;
      }

      if (inRTB && (colA || colB)) {
        rtbList.push({
          type: colA || 'RTB',
          content: colB || colC || '',
        });
        continue;
      }
    }

    if (currentKSP) {
      currentKSP.targetAudience = this.fillTargetAudience(currentTA);
      kspGroups.push(this.fillKSPGroup(currentKSPIndex, currentKSP));
    }

    return {
      productName,
      positioning,
      slogan,
      competitors,
      kspGroups,
      rtbList,
    };
  }

  private fillTargetAudience(
    partial: Partial<KSPGroup['targetAudience']>,
  ): KSPGroup['targetAudience'] {
    return {
      group: partial.group || '',
      persona: partial.persona || '',
      scenario: partial.scenario || '',
      painPoint: partial.painPoint || '',
      conversionMotivation: partial.conversionMotivation || '',
      conversionConcern: partial.conversionConcern || '',
      reasonsToBelieve: partial.reasonsToBelieve || '',
    };
  }

  private fillKSPGroup(index: number, partial: Partial<KSPGroup>): KSPGroup {
    return {
      index,
      title: partial.title || '',
      description: partial.description || '',
      userPainPoint: partial.userPainPoint || '',
      competitorWeakness: partial.competitorWeakness || '',
      vocEvidence: partial.vocEvidence || '',
      targetAudience: partial.targetAudience || this.fillTargetAudience({}),
    };
  }

  private parseSellingPoints(sheet: XLSX.WorkSheet): SellingPoint[] {
    this.validateHeaders(sheet, SELLING_POINT_HEADERS, 0, '卖点排序');

    const rowCount = this.getSheetRowCount(sheet);
    const items: SellingPoint[] = [];

    for (let row = 1; row < rowCount; row++) {
      const rank = this.getCellValue(sheet, row, 0);
      if (!rank) continue;

      items.push({
        rank: parseInt(rank, 10) || row,
        title: this.getCellValue(sheet, row, 1),
        coreArgument: this.getCellValue(sheet, row, 2),
        userPainPoint: this.getCellValue(sheet, row, 3),
        differentiationScore: parseFloat(this.getCellValue(sheet, row, 4)) || 0,
        differentiationReason: this.getCellValue(sheet, row, 5),
        demandScore: parseFloat(this.getCellValue(sheet, row, 6)) || 0,
        demandReason: this.getCellValue(sheet, row, 7),
        dataScore: parseFloat(this.getCellValue(sheet, row, 8)) || 0,
        dataReason: this.getCellValue(sheet, row, 9),
        overallScore: parseFloat(this.getCellValue(sheet, row, 10)) || 0,
        type: this.getCellValue(sheet, row, 11),
        vocFrequency: this.getCellValue(sheet, row, 12),
      });
    }

    return items;
  }

  private parseCoreAdvantages(sheet: XLSX.WorkSheet): CoreAdvantage[] {
    this.validateHeaders(sheet, CORE_ADVANTAGE_HEADERS, 0, '核心优势总结');

    const rowCount = this.getSheetRowCount(sheet);
    const items: CoreAdvantage[] = [];

    for (let row = 1; row < rowCount; row++) {
      const index = this.getCellValue(sheet, row, 0);
      if (!index) continue;

      items.push({
        index: parseInt(index, 10) || row,
        title: this.getCellValue(sheet, row, 1),
        description: this.getCellValue(sheet, row, 2),
        competitorComparison: this.getCellValue(sheet, row, 3),
      });
    }

    return items;
  }
}
