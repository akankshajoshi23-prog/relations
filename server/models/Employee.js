import mongoose from 'mongoose'

// ONE-TO-MANY: Each employee belongs to ONE department (departmentId is a foreign key ref)
// MANY-TO-MANY: Each employee can be on MANY projects (array of refs)
const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },

  // ONE-TO-MANY relationship: ref to Department
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: true
  },

  // MANY-TO-MANY relationship: array of refs to Projects
  projectIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  }]

}, { timestamps: true })

export default mongoose.model('Employee', employeeSchema)
