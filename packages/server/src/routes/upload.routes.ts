import { Router, Response } from 'express';
import multer from 'multer';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { parseXml } from '../utils/xml.utils';
import { extractReport } from '../services/extraction.service';
import { Report } from '../models/report.model';
import { logger } from '../utils/logger';

const router = Router();

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB
  },
  fileFilter: (req, file, cb) => {
    if (!file.originalname.toLowerCase().endsWith('.xml')) {
      return cb(new Error('Only XML files are allowed'));
    }
    cb(null, true);
  },
});

/**
 * POST /api/upload
 * Upload and process XML file
 */
router.post(
  '/',
  authenticate,
  upload.single('file'),
  async (req: AuthRequest, res: Response) => {
    try {
      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded',
        });
      }
      
      // Parse XML
      const xmlString = req.file.buffer.toString('utf-8');
      let xmlJson;
      
      try {
        xmlJson = parseXml(xmlString);
      } catch (error) {
        logger.error('XML parsing error:', error);
        return res.status(400).json({
          success: false,
          message: 'Invalid XML format',
        });
      }
      
      // Extract report data
      let extractedData;
      try {
        extractedData = extractReport(xmlJson);
      } catch (error) {
        logger.error('Data extraction error:', error);
        return res.status(400).json({
          success: false,
          message: 'Error extracting data from XML',
        });
      }
      
      // Save to database
      const report = new Report({
        userId: req.user!.userId,
        basic: extractedData.basic,
        summary: extractedData.summary,
        accounts: extractedData.accounts,
        sourceReportNumber: extractedData.sourceReportNumber,
        reportDate: extractedData.reportDate,
        reportTime: extractedData.reportTime,
        rawXml: xmlString,
      });
      
      await report.save();
      
      logger.info(`Report created: ${report._id} for user: ${req.user!.userId}`);
      
      res.status(201).json({
        success: true,
        message: 'File uploaded and processed successfully',
        data: {
          reportId: report._id,
          creditScore: extractedData.basic.creditScore,
        },
      });
    } catch (error: any) {
      logger.error('Upload error:', error);
      
      if (error.message === 'Only XML files are allowed') {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
      
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds 2MB limit',
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Error processing file',
      });
    }
  }
);

export default router;

