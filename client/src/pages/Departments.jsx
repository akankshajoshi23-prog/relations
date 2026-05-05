import { useState, useEffect } from 'react'
import { deptAPI, empAPI } from '../api'
import toast from 'react-hot-toast'

export default function Departments() {
  const [departments, setDepartments] = useState([])
  const [employees, setEmployees] = useState([])
  const [form, setForm] = useState({ name: '', location: '' })
  const [editId, setEditId] = useState(null)
  const [selected, setSelected] = useState(null)
  const [deptEmployees, setDeptEmployees] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    const [d, e] = await Promise.all([deptAPI.getAll(), empAPI.getAll()])
    setDepartments(d.data)
    setEmployees(e.data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.location) return toast.error('Fill all fields')
    try {
      if (editId) {
        await deptAPI.update(editId, form)
        toast.success('Department updated')
      } else {
        await deptAPI.create(form)
        toast.success('Department created')
      }
      setForm({ name: '', location: '' })
      setEditId(null)
      fetchAll()
    } catch {
      toast.error('Something went wrong')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this department?')) return
    await deptAPI.delete(id)
    toast.success('Deleted')
    if (selected === id) setSelected(null)
    fetchAll()
  }

  const handleEdit = (dept) => {
    setEditId(dept._id)
    setForm({ name: dept.name, location: dept.location })
  }

  const viewEmployees = async (dept) => {
    setLoading(true)
    setSelected(dept._id)
    const res = await deptAPI.getWithEmployees(dept._id)
    setDeptEmployees(res.data.employees)
    setLoading(false)
  }

  const empCount = (deptId) => employees.filter(e => e.departmentId?._id === deptId || e.departmentId === deptId).length

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

      {/* LEFT: Form + List */}
      <div>
        <div className="rel-banner rel-one">
          🏢 One-to-Many — One department has many employees
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div className="section-label">{editId ? 'Edit department' : 'Add department'}</div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              placeholder="Department name (e.g. Engineering)"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
            <input
              placeholder="Location (e.g. New York)"
              value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn-primary">{editId ? 'Update' : 'Create'}</button>
              {editId && <button type="button" className="btn-ghost" onClick={() => { setEditId(null); setForm({ name: '', location: '' }) }}>Cancel</button>}
            </div>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {departments.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: 20 }}>No departments yet. Create one above.</p>}
          {departments.map(dept => (
            <div key={dept._id} className="card" style={{ borderLeft: selected === dept._id ? '4px solid #4f46e5' : '4px solid transparent' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{dept.name}</div>
                  <div style={{ color: '#64748b', fontSize: 12, marginTop: 3 }}>📍 {dept.location}</div>
                  <div style={{ marginTop: 6 }}>
                    <span className="badge badge-blue">{empCount(dept._id)} employee{empCount(dept._id) !== 1 ? 's' : ''}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn-ghost" onClick={() => viewEmployees(dept)}>View</button>
                  <button className="btn-warning" onClick={() => handleEdit(dept)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(dept._id)}>Del</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: Employees in selected dept */}
      <div>
        <div className="card" style={{ minHeight: 300 }}>
          {!selected ? (
            <div style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: '60px 0' }}>
              Click <strong>View</strong> on a department to see its employees
            </div>
          ) : loading ? (
            <div style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: 40 }}>Loading...</div>
          ) : (
            <>
              <div className="section-label">Employees in this department</div>
              <div style={{ background: '#f8fafc', borderRadius: 8, padding: '8px 12px', marginBottom: 14, fontSize: 12, color: '#475569' }}>
                <strong>MongoDB query:</strong> <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: 4 }}>Employee.find({'{ departmentId: ObjectId("...") }'})</code>
              </div>
              {deptEmployees.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: 13 }}>No employees in this department yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {deptEmployees.map(emp => (
                    <div key={emp._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#eff6ff', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>
                        {emp.name[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{emp.name}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{emp.role}</div>
                      </div>
                      {emp.projectIds?.length > 0 && (
                        <div style={{ marginLeft: 'auto' }}>
                          <span className="badge badge-purple">{emp.projectIds.length} project{emp.projectIds.length !== 1 ? 's' : ''}</span>
                        </div>
                      )}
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
