import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  status: { type: String, enum: ['active', 'completed', 'planning'], default: 'active' }
}, { timestamps: true })

export default mongoose.model('Project', projectSchema)
