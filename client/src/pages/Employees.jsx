import { useState, useEffect } from 'react'
import { empAPI, deptAPI, projAPI } from '../api'
import toast from 'react-hot-toast'

export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [projects, setProjects] = useState([])
  const [form, setForm] = useState({ name: '', role: '', departmentId: '' })
  const [editId, setEditId] = useState(null)
  const [assignEmpId, setAssignEmpId] = useState(null)
  const [assignProjId, setAssignProjId] = useState('')

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    const [e, d, p] = await Promise.all([empAPI.getAll(), deptAPI.getAll(), projAPI.getAll()])
    setEmployees(e.data)
    setDepartments(d.data)
    setProjects(p.data)
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!form.name || !form.role || !form.departmentId) return toast.error('Fill all fields')
    try {
      if (editId) {
        await empAPI.update(editId, form)
        toast.success('Employee updated')
      } else {
        await empAPI.create(form)
        toast.success('Employee created')
      }
      setForm({ name: '', role: '', departmentId: '' })
      setEditId(null)
      fetchAll()
    } catch {
      toast.error('Something went wrong')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this employee?')) return
    await empAPI.delete(id)
    toast.success('Deleted')
    fetchAll()
  }

  const handleAssign = async (empId) => {
    if (!assignProjId) return toast.error('Select a project')
    await empAPI.assignProject(empId, assignProjId)
    toast.success('Project assigned')
    setAssignEmpId(null)
    setAssignProjId('')
    fetchAll()
  }

  const handleRemoveProject = async (empId, projId) => {
    await empAPI.removeProject(empId, projId)
    toast.success('Project removed')
    fetchAll()
  }

  return (
    <div>
      {/* Both relationship banners */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
        <div className="rel-banner rel-one" style={{ marginBottom: 0 }}>
          🏢 One-to-Many — Each employee belongs to one department (departmentId field)
        </div>
        <div className="rel-banner rel-many" style={{ marginBottom: 0 }}>
          📁 Many-to-Many — Each employee can be on multiple projects (projectIds array)
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20 }}>

        {/* Form */}
        <div>
          <div className="card">
            <div className="section-label">{editId ? 'Edit employee' : 'Add employee'}</div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                placeholder="Name (e.g. Alice Chen)"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
              <input
                placeholder="Role (e.g. Engineer)"
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value })}
              />
              <select
                value={form.departmentId}
                onChange={e => setForm({ ...form, departmentId: e.target.value })}
              >
                <option value="">— Select Department —</option>
                {departments.map(d => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
              <div style={{ background: '#f8fafc', borderRadius: 6, padding: '8px 10px', fontSize: 11, color: '#64748b' }}>
                <strong>Stores as:</strong> <code style={{ background: '#e2e8f0', padding: '1px 5px', borderRadius: 3 }}>departmentId: ObjectId</code>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn-primary">{editId ? 'Update' : 'Create'}</button>
                {editId && <button type="button" className="btn-ghost" onClick={() => { setEditId(null); setForm({ name: '', role: '', departmentId: '' }) }}>Cancel</button>}
              </div>
            </form>
          </div>
        </div>

        {/* Employee list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {employees.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>
              No employees yet. Add one and assign a department.
            </div>
          )}
          {employees.map(emp => (
            <div key={emp._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#eff6ff', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15, flexShrink: 0 }}>
                    {emp.name[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{emp.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{emp.role}</div>

                    {/* ONE-TO-MANY: department */}
                    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Dept</span>
                      {emp.departmentId ? (
                        <span className="badge badge-blue">{emp.departmentId.name} · {emp.departmentId.location}</span>
                      ) : (
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>No department</span>
                      )}
                    </div>

                    {/* MANY-TO-MANY: projects */}
                    <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#6d28d9', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Projects</span>
                      {emp.projectIds?.length === 0 && <span style={{ fontSize: 11, color: '#94a3b8' }}>None assigned</span>}
                      {emp.projectIds?.map(proj => (
                        <span key={proj._id} className="tag">
                          {proj.name}
                          <button
                            onClick={() => handleRemoveProject(emp._id, proj._id)}
                            style={{ background: 'none', padding: '0 2px', fontSize: 12, color: '#94a3b8', minWidth: 'auto' }}
                            title="Remove"
                          >×</button>
                        </span>
                      ))}
                      <button
                        className="btn-ghost"
                        style={{ padding: '2px 8px', fontSize: 11 }}
                        onClick={() => setAssignEmpId(assignEmpId === emp._id ? null : emp._id)}
                      >+ assign</button>
                    </div>

                    {/* Assign project inline */}
                    {assignEmpId === emp._id && (
                      <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                        <select
                          value={assignProjId}
                          onChange={e => setAssignProjId(e.target.value)}
                          style={{ width: 180 }}
                        >
                          <option value="">— Select project —</option>
                          {projects
                            .filter(p => !emp.projectIds?.find(ep => ep._id === p._id))
                            .map(p => <option key={p._id} value={p._id}>{p.name}</option>)
                          }
                        </select>
                        <button className="btn-success" style={{ whiteSpace: 'nowrap' }} onClick={() => handleAssign(emp._id)}>Assign</button>
                        <button className="btn-ghost" onClick={() => setAssignEmpId(null)}>Cancel</button>
                      </div>
                    )}

                    {/* Show raw document structure */}
                    <div style={{ marginTop: 10, background: '#f8fafc', borderRadius: 6, padding: '7px 10px', fontSize: 10.5, fontFamily: 'monospace', color: '#475569', lineHeight: 1.6 }}>
                      <span style={{ color: '#94a3b8' }}>// MongoDB document</span><br />
                      {'{ '}<span style={{ color: '#1d4ed8' }}>departmentId</span>: <span style={{ color: '#059669' }}>ObjectId("{emp.departmentId?._id?.slice(0,8)}...")</span>,<br />
                      &nbsp;&nbsp;<span style={{ color: '#6d28d9' }}>projectIds</span>: [<span style={{ color: '#059669' }}>{emp.projectIds?.map(p => `ObjectId("${p._id?.slice(0,6)}...")`).join(', ')}</span>]{' }'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn-warning" onClick={() => { setEditId(emp._id); setForm({ name: emp.name, role: emp.role, departmentId: emp.departmentId?._id || '' }) }}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(emp._id)}>Del</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
