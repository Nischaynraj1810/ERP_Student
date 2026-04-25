import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    date: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['present', 'absent'],
      required: true
    },
    marked_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false
  }
);

attendanceSchema.index({ student_id: 1, date: 1 }, { unique: true });

attendanceSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    delete ret._id;
    return ret;
  }
});

export default mongoose.model('Attendance', attendanceSchema);
