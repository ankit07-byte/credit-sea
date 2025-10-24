import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { Report } from '../models/report.model';
import { logger } from '../utils/logger';

const router = Router();

/**
 * GET /api/reports
 * Get all reports for current user
 */
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { pan, page = '1', limit = '10' } = req.query;
    
    const query: any = { userId: req.user!.userId };
    
    // Filter by PAN if provided
    if (pan) {
      query['basic.pan'] = pan;
    }
    
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;
    
    const reports = await Report.find(query)
      .select('-rawXml')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);
    
    const total = await Report.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    logger.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reports',
    });
  }
});

/**
 * GET /api/reports/:id
 * Get single report by ID
 */
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const report = await Report.findOne({
      _id: req.params.id,
      userId: req.user!.userId,
    }).select('-rawXml');
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }
    
    res.json({
      success: true,
      data: { report },
    });
  } catch (error) {
    logger.error('Get report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching report',
    });
  }
});

/**
 * GET /api/reports/:id/accounts
 * Get accounts for a report with filters
 */
router.get('/:id/accounts', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { type, active } = req.query;
    
    const report = await Report.findOne({
      _id: req.params.id,
      userId: req.user!.userId,
    });
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }
    
    let accounts = report.accounts;
    
    // Filter by type (credit-card)
    if (type === 'credit-card') {
      accounts = accounts.filter(acc => acc.accountTypeCode === '10');
    }
    
    // Filter by active status
    if (active === 'true') {
      const closedStatusCodes = ['13'];
      accounts = accounts.filter(acc => {
        const hasNoCloseDate = !acc.closedOn;
        const isNotClosedStatus = !closedStatusCodes.includes(acc.accountStatusCode || '');
        return hasNoCloseDate && isNotClosedStatus;
      });
    }
    
    res.json({
      success: true,
      data: { accounts },
    });
  } catch (error) {
    logger.error('Get accounts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching accounts',
    });
  }
});

/**
 * GET /api/reports/:id/download
 * Download report as JSON
 */
router.get('/:id/download', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const report = await Report.findOne({
      _id: req.params.id,
      userId: req.user!.userId,
    });
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }
    
    // Set headers for file download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=report-${report._id}.json`
    );
    
    res.json({
      reportId: report._id,
      basic: report.basic,
      summary: report.summary,
      accounts: report.accounts,
      sourceReportNumber: report.sourceReportNumber,
      reportDate: report.reportDate,
      reportTime: report.reportTime,
      createdAt: report.createdAt,
    });
  } catch (error) {
    logger.error('Download report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading report',
    });
  }
});

export default router;

