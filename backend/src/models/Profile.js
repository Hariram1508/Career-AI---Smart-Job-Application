import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    fullName: { type: String, default: '' },
    headline: { type: String, default: '' },
    targetRole: { type: String, default: '' },
    yearsExperience: { type: String, default: '' },
    skills: { type: [String], default: [] },
    resumeText: { type: String, default: '' },
    portfolioUrl: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret._id;
        delete ret.__v;
        delete ret.key;
        return ret;
      },
    },
  }
);

const Profile = mongoose.models.Profile || mongoose.model('Profile', profileSchema);

export default Profile;
