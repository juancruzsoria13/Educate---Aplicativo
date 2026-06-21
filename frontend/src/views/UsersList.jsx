import { useEffect, useState } from 'react';
import { getUsers, updateUser, deleteUser, createUser } from '../services/userServices';
import { getUserFromToken } from '../services/storageService';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody,
  CircularProgress, Alert, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, TextField, FormControl, InputLabel, Select, MenuItem, Grid,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { toast } from 'sonner';

const capitalize = (str = '') => str.charAt(0).toUpperCase() + str.slice(1);
const emptyForm = { name: '', email: '', password: '', role: 'student', studentId: '', department: '' };

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editFormData, setEditFormData] = useState(emptyForm);
  const [editErrors, setEditErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createFormData, setCreateFormData] = useState(emptyForm);
  const [createErrors, setCreateErrors] = useState({});
  const [creating, setCreating] = useState(false);

  const loadUsers = () => {
    setLoading(true);
    setError('');
    getUsers()
      .then(r => {
        setUsers(
          (r.data || [])
            .map(u => ({ ...u, role: u.role || 'student', name: u.name || '', email: u.email || '', studentId: u.studentId || '', department: u.department || '' }))
            .filter(u => u._id)
        );
      })
      .catch(e => setError(e.message || 'Error al cargar los usuarios'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setCurrentUser(getUserFromToken());
    loadUsers();
  }, []);

  const admins   = users.filter(u => u.role === 'admin');
  const teachers = users.filter(u => u.role === 'teacher');
  const students = users.filter(u => u.role === 'student');

  const canEditUser = (user) => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    if (currentUser.role === 'teacher') return user.role === 'student';
    return false;
  };
  const canCreate = currentUser?.role === 'admin' || currentUser?.role === 'teacher';

  // ── VALIDATION ──
  const validateForm = (data, requirePassword = false) => {
    const errors = {};
    if (!data.name?.trim()) errors.name = 'El nombre es requerido';
    if (!data.email?.trim()) errors.email = 'El email es requerido';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Email inválido';
    if (requirePassword && !data.password) errors.password = 'La contraseña es requerida';
    if (data.password && data.password.length < 6) errors.password = 'Mínimo 6 caracteres';
    if (data.role === 'student' && !data.studentId?.trim()) errors.studentId = 'El legajo es requerido';
    if (data.role === 'teacher' && !data.department?.trim()) errors.department = 'El departamento es requerido';
    return errors;
  };

  // ── EDIT ──
  const handleEditClick = (user) => {
    setSelectedUser(user);
    setEditFormData({ name: user.name, email: user.email, password: '', role: user.role, studentId: user.studentId, department: user.department });
    setEditErrors({});
    setEditDialogOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
    if (editErrors[name]) setEditErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSaveEdit = async () => {
    const errors = validateForm(editFormData);
    if (Object.keys(errors).length > 0) { setEditErrors(errors); return; }
    setSaving(true);
    try {
      const payload = { name: editFormData.name.trim(), email: editFormData.email.trim().toLowerCase() };
      if (currentUser?.role === 'admin') payload.role = editFormData.role;
      if (editFormData.password) payload.password = editFormData.password;
      if (editFormData.role === 'student') payload.studentId = editFormData.studentId.trim();
      else if (editFormData.role === 'teacher') payload.department = editFormData.department.trim();
      await updateUser(selectedUser._id, payload);
      toast.success('Usuario actualizado exitosamente');
      setEditDialogOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Error al actualizar');
    } finally {
      setSaving(false);
    }
  };

  // ── DELETE ──
  const handleDeleteClick = (user) => { setSelectedUser(user); setDeleteDialogOpen(true); };

  const handleConfirmDelete = async () => {
    setSaving(true);
    try {
      await deleteUser(selectedUser._id);
      toast.success('Usuario eliminado exitosamente');
      setDeleteDialogOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Error al eliminar');
    } finally {
      setSaving(false);
    }
  };

  // ── CREATE ──
  const handleOpenCreate = () => {
    setCreateFormData(emptyForm);
    setCreateErrors({});
    setCreateDialogOpen(true);
  };

  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setCreateFormData(prev => ({ ...prev, [name]: value }));
    if (createErrors[name]) setCreateErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleConfirmCreate = async () => {
    const errors = validateForm(createFormData, true);
    if (Object.keys(errors).length > 0) { setCreateErrors(errors); return; }
    setCreating(true);
    try {
      const payload = { name: createFormData.name.trim(), email: createFormData.email.trim().toLowerCase(), password: createFormData.password, role: createFormData.role };
      if (createFormData.role === 'student') payload.studentId = createFormData.studentId.trim();
      else if (createFormData.role === 'teacher') payload.department = createFormData.department.trim();
      await createUser(payload);
      toast.success('Usuario creado exitosamente');
      setCreateDialogOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Error al crear');
    } finally {
      setCreating(false);
    }
  };

  // ── TABLA HELPER ──
  const renderTable = (title, userList, headerColor, getInfo, showActions) => {
    if (userList.length === 0) return null;
    return (
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" fontWeight={700} color="#0A1A2F" mb={1.5}>{title}</Typography>
        <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: headerColor }}>
                <TableCell sx={{ color: 'white', fontWeight: 700, borderBottom: 'none' }}>Nombre</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 700, borderBottom: 'none' }}>Email</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 700, borderBottom: 'none' }}>Info</TableCell>
                {showActions && <TableCell sx={{ color: 'white', fontWeight: 700, borderBottom: 'none' }} align="right">Acciones</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {userList.map(u => {
                if (!u?._id) return null;
                const hasEdit = showActions && canEditUser(u);
                const hasDel = showActions && canEditUser(u);
                return (
                  <TableRow key={u._id} sx={{ '&:hover': { backgroundColor: 'rgba(37,99,235,0.04)' }, transition: 'background 0.15s' }}>
                    <TableCell sx={{ fontWeight: 500 }}>{u.name}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>{u.email}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{getInfo(u)}</TableCell>
                    {showActions && (
                      <TableCell align="right">
                        {hasEdit && (
                          <IconButton onClick={() => handleEditClick(u)} size="small"
                            sx={{ color: '#2563eb', '&:hover': { bgcolor: 'rgba(37,99,235,0.08)' } }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        )}
                        {hasDel && (
                          <IconButton onClick={() => handleDeleteClick(u)} size="small"
                            sx={{ color: '#ef4444', '&:hover': { bgcolor: 'rgba(239,68,68,0.08)' } }}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>
      </Box>
    );
  };

  // ── VISTA ESTUDIANTE ──
  if (currentUser?.role === 'student') {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" fontWeight={700} mb={3} color="#0A1A2F">Usuarios</Typography>
        {loading && <CircularProgress />}
        {error && <Alert severity="error">{error}</Alert>}
        {!loading && !error && (
          <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden' }}>
            {users.map(u => (
              <Box key={u._id} sx={{ py: 1.5, px: 2.5, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' }, '&:hover': { bgcolor: 'rgba(37,99,235,0.04)' } }}>
                <Typography fontWeight={500}>{u.name}</Typography>
              </Box>
            ))}
            {users.length === 0 && <Typography color="text.secondary" sx={{ p: 2 }}>No hay usuarios.</Typography>}
          </Paper>
        )}
      </Box>
    );
  }

  // ── VISTA ADMIN / PROFESOR ──
  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700} color="#0A1A2F">Usuarios</Typography>
        {canCreate && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}
            sx={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', textTransform: 'none', fontWeight: 600 }}>
            Agregar Usuario
          </Button>
        )}
      </Box>

      {loading && <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {!loading && !error && (
        <>
          {/* Tabla Admins — solo visible para admin */}
          {currentUser?.role === 'admin' && renderTable(
            'Administradores', admins, '#4c1d95',
            () => 'Administrador',
            false
          )}

          {/* Tabla Profesores */}
          {renderTable(
            'Profesores', teachers, '#1e3a8a',
            u => u.department || '—',
            currentUser?.role === 'admin'
          )}

          {/* Tabla Estudiantes */}
          {renderTable(
            'Estudiantes', students, '#0A1A2F',
            u => u.studentId ? `Legajo: ${u.studentId}` : '—',
            true
          )}

          {admins.length === 0 && teachers.length === 0 && students.length === 0 && (
            <Typography color="text.secondary">No hay usuarios para mostrar.</Typography>
          )}
        </>
      )}

      {/* Diálogo Editar */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Editar Usuario</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Nombre" name="name" value={editFormData.name} onChange={handleEditChange}
                error={!!editErrors.name} helperText={editErrors.name} required inputProps={{ autoComplete: 'off' }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Email" name="email" type="email" value={editFormData.email} onChange={handleEditChange}
                error={!!editErrors.email} helperText={editErrors.email} required inputProps={{ autoComplete: 'off' }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Contraseña (vacío = sin cambios)" name="password" type="password"
                value={editFormData.password} onChange={handleEditChange} error={!!editErrors.password}
                helperText={editErrors.password} inputProps={{ autoComplete: 'new-password' }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth disabled={currentUser?.role !== 'admin'}>
                <InputLabel>Rol</InputLabel>
                <Select name="role" value={editFormData.role} label="Rol" onChange={handleEditChange}>
                  <MenuItem value="student">Estudiante</MenuItem>
                  <MenuItem value="teacher">Profesor</MenuItem>
                  {currentUser?.role === 'admin' && <MenuItem value="admin">Administrador</MenuItem>}
                </Select>
                {currentUser?.role !== 'admin' && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>Solo los administradores pueden cambiar roles</Typography>
                )}
              </FormControl>
            </Grid>
            {editFormData.role === 'student' && (
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Legajo" name="studentId" value={editFormData.studentId} onChange={handleEditChange}
                  error={!!editErrors.studentId} helperText={editErrors.studentId} required inputProps={{ autoComplete: 'off' }} />
              </Grid>
            )}
            {editFormData.role === 'teacher' && (
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Departamento" name="department" value={editFormData.department} onChange={handleEditChange}
                  error={!!editErrors.department} helperText={editErrors.department} required inputProps={{ autoComplete: 'off' }} />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleSaveEdit} variant="contained" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Eliminar */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <Typography>¿Eliminar a <strong>{selectedUser?.name}</strong>? Esta acción no se puede deshacer.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleConfirmDelete} variant="contained" color="error" disabled={saving}>
            {saving ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Crear */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar Usuario</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Nombre" name="name" value={createFormData.name} onChange={handleCreateChange}
                error={!!createErrors.name} helperText={createErrors.name} required inputProps={{ autoComplete: 'off' }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Email" name="email" type="email" value={createFormData.email} onChange={handleCreateChange}
                error={!!createErrors.email} helperText={createErrors.email} required inputProps={{ autoComplete: 'off' }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Contraseña" name="password" type="password" value={createFormData.password}
                onChange={handleCreateChange} error={!!createErrors.password} helperText={createErrors.password}
                required inputProps={{ autoComplete: 'new-password' }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth disabled={currentUser?.role === 'teacher'}>
                <InputLabel>Rol</InputLabel>
                <Select name="role" value={createFormData.role} label="Rol" onChange={handleCreateChange}>
                  <MenuItem value="student">Estudiante</MenuItem>
                  {currentUser?.role === 'admin' && <MenuItem value="teacher">Profesor</MenuItem>}
                </Select>
                {currentUser?.role === 'teacher' && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>Los profesores solo pueden crear estudiantes</Typography>
                )}
              </FormControl>
            </Grid>
            {createFormData.role === 'student' && (
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Legajo" name="studentId" value={createFormData.studentId} onChange={handleCreateChange}
                  error={!!createErrors.studentId} helperText={createErrors.studentId} required inputProps={{ autoComplete: 'off' }} />
              </Grid>
            )}
            {createFormData.role === 'teacher' && (
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Departamento" name="department" value={createFormData.department} onChange={handleCreateChange}
                  error={!!createErrors.department} helperText={createErrors.department} required inputProps={{ autoComplete: 'off' }} />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleConfirmCreate} variant="contained" disabled={creating}>
            {creating ? 'Creando...' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
