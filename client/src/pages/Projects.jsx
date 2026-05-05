import { useState, useEffect } from 'react'
import { projAPI } from '../api'
import toast from 'react-hot-toast'

const STATUS_COLORS = { active: 'badge-green', planning: 'badge-orange', completed: 'badge-blue' }

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [form, setForm] = useState({ name: '', status: 'active' })
  const [editId, setEditId] = useState(null)
  const [selected, setSelected] = useState(null)
  const [projEmployees, setProjEmployees] = useState([])
  const [projName, setProjName] = useState('')

  useEffect(() => { fetchProjects() }, [])

  const fetchProjects = async () => {
    const res = await projAPI.getAll()
    setProjects(res.data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name) return toast.error('Enter a project name')
    try {
      if (editId) {
        await projAPI.update(editId, form)
        toast.success('Project updated')
      } else {
        await projAPI.create(form)
        toast.success('Project created')
      }
      setForm({ name: '', status: 'active' })
      setEditId(null)
      fetchProjects()
    } catch {
      toast.error('Something went wrong')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this project? It will be removed from all employees.')) return
    await projAPI.delete(id)
    toast.success('Deleted')
    if (selected === id) setSelected(null)
    fetchProjects()
  }

  const viewEmployees = async (proj) => {
    setSelected(proj._id)
    setProjName(proj.name)
    const res = await projAPI.getWithEmployees(proj._id)
    setProjEmployees(res.data.employees)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
      <div>
        <div className="rel-banner rel-many">
          📁 Many-to-Many — Projects can have many employees and vice versa
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div className="section-label">{editId ? 'Edit project' : 'Add project'}</div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              placeholder="Project name (e.g. Website Redesign)"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn-primary">{editId ? 'Update' : 'Create'}</button>
              {editId && <button type="button" className="btn-ghost" onClick={() => { setEditId(null); setForm({ name: '', status: 'active' }) }}>Cancel</button>}
            </div>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {projects.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: 20 }}>No projects yet.</p>}
          {projects.map(proj => (
            <div key={proj._id} className="card" style={{ borderLeft: selected === proj._id ? '4px solid #6d28d9' : '4px solid transparent' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{proj.name}</div>
                  <div style={{ marginTop: 5 }}>
                    <span className={`badge ${STATUS_COLORS[proj.status]}`}>{proj.status}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn-ghost" onClick={() => viewEmployees(proj)}>View</button>
                  <button className="btn-warning" onClick={() => { setEditId(proj._id); setForm({ name: proj.name, status: proj.status }) }}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(proj._id)}>Del</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="card" style={{ minHeight: 300 }}>
          {!selected ? (
            <div style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: '60px 0' }}>
              Click <strong>View</strong> on a project to see its employees
            </div>
          ) : (
            <>
              <div className="section-label">Employees on: {projName}</div>
              <div style={{ background: '#f8fafc', borderRadius: 8, padding: '8px 12px', marginBottom: 14, fontSize: 12, color: '#475569' }}>
                <strong>MongoDB query:</strong> <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: 4 }}>Employee.find({'{ projectIds: ObjectId("...") }'})</code>
              </div>
              {projEmployees.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: 13 }}>No employees assigned to this project yet. Go to Employees tab to assign.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {projEmployees.map(emp => (
                    <div key={emp._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#f5f3ff', color: '#6d28d9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>
                        {emp.name[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{emp.name}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{emp.role} · {emp.departmentId?.name}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
