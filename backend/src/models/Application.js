import mongoose from 'mongoose';

export const STATUS_VALUES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
export const WORK_MODE_VALUES = ['remote', 'hybrid', 'onsite'];
export const PRIORITY_VALUES = ['low', 'medium', 'high'];

const interviewQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    focusArea: { type: String, default: '' },
    tip: { type: String, default: '' },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: STATUS_VALUES,
      default: 'wishlist',
      index: true,
    },
    workMode: {
      type: String,
      enum: WORK_MODE_VALUES,
      default: 'hybrid',
    },
    location: { type: String, default: '', trim: true },
    salaryRange: { type: String, default: '', trim: true },
    jobUrl: { type: String, default: '', trim: true },
    jobDescription: { type: String, default: '' },
    appliedDate: { type: String, default: '' },
    interviewDate: { type: String, default: '' },
    interviewStage: { type: String, default: '', trim: true },
    followUpDate: { type: String, default: '' },
    priority: {
      type: String,
      enum: PRIORITY_VALUES,
      default: 'medium',
    },
    contactName: { type: String, default: '', trim: true },
    contactEmail: { type: String, default: '', trim: true },
    notes: { type: String, default: '' },
    aiAnalysis: {
      matchScore: { type: Number, min: 0, max: 100, default: null },
      readinessLabel: { type: String, default: '' },
      matchedSkills: { type: [String], default: [] },
      missingSkills: { type: [String], default: [] },
      recommendations: { type: [String], default: [] },
      rewrittenBullets: { type: [String], default: [] },
      provider: { type: String, default: '' },
      analyzedAt: { type: String, default: '' },
    },
    coverLetter: { type: String, default: '' },
    outreachMessage: { type: String, default: '' },
    interviewPrep: {
      technicalQuestions: { type: [interviewQuestionSchema], default: [] },
      behavioralQuestions: { type: [interviewQuestionSchema], default: [] },
      questionsToAsk: { type: [String], default: [] },
      provider: { type: String, default: '' },
      generatedAt: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Application =
  mongoose.models.Application || mongoose.model('Application', applicationSchema);

export default Application;
