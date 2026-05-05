import express from 'express'
import Project from '../models/Project.js'
import Employee from '../models/Employee.js'

const router = express.Router()

// GET all projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
    res.json(projects)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET one project with all its employees (reverse MANY-TO-MANY lookup)
router.get('/:id/employees', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
    const employees = await Employee.find({ projectIds: req.params.id })
      .populate('departmentId', 'name')
    res.json({ project, employees })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// CREATE project
router.post('/', async (req, res) => {
  try {
    const project = await Project.create(req.body)
    res.status(201).json(project)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// UPDATE project
router.put('/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(project)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// DELETE project
router.delete('/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id)
    // Also remove this project from all employees
    await Employee.updateMany(
      { projectIds: req.params.id },
      { $pull: { projectIds: req.params.id } }
    )
    res.json({ message: 'Project deleted and removed from all employees' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
