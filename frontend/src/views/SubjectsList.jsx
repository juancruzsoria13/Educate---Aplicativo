import { useEffect, useState } from 'react';
import {
  Grid, Card, CardContent, Typography, Chip, Box, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  TextField, FormControl, InputLabel, Select, MenuItem, List,
  ListItem, ListItemText, Divider, CircularProgress,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import GroupIcon from '@mui/icons-material/Group';
import SchoolIcon from '@mui/icons-material/School';
import { getSubjects, updateSubject, deleteSubject, enrollStudent } from '../services/subjectServices';
import { getUsers } from '../services/userServices';
import SubjectForm from '../components/subjects/SubjectForm';
import { getUserFromToken } from '../services/storageService';
import { toast } from 'sonner';

export default function SubjectsList() {
  const currentUser = getUserFromToken();
  const isStudent = currentUser?.role === 'student';
  const canManageSubject = currentUser?.role === 'admin' || currentUser?.role === 'teacher';
  const canDeleteSubject = currentUser?.role === 'admin';

  const [subjects, setSubjects] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [teachers, setTeachers] = useState([]);
  const [enrolling, setEnrolling] = useState({});

  // Edit dialog
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '', code: '', description: '', teacher: '',
    schedule: { day: '', startTime: '', endTime: '' },
  });
  const [editErrors, setEditErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Delete dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Students dialog
  const [studentsDialogOpen, setStudentsDialogOpen] = useState(false);
  const [viewingSubject, setViewingSubject] = useState(null);

  const daysOfWeek = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  const loadSubjects = () => {
    getSubjects()
      .then(res => setSubjects(res.data || []))
      .catch(console.error);
  };

  const loadTeachers = async () => {
    try {
      const response = await getUsers();
      setTeachers((response.data || []).filter(u => u.role === 'teacher'));
    } catch (error) {
      console.error('Error al cargar profesores:', error);
    }
  };

  useEffect(() => {
    loadSubjects();
    loadTeachers();
  }, [refreshKey]);

  const isEnrolled = (subject) =>
    subject.students?.some(s => s._id === currentUser?.userId);

  const handleEnroll = async (subject) => {
    setEnrolling(prev => ({ ...prev, [subject._id]: true }));
    try {
      await enrollStudent(subject._id, currentUser.userId);
      toast.success(`Te inscribiste en ${subject.name}`);
      loadSubjects();
    } catch (err) {
      toast.error(err.message || 'Error al inscribirse');
    } finally {
      setEnrolling(prev => ({ ...prev, [subject._id]: false }));
    }
  };

  // ── EDIT ──
  const handleEditClick = (subject) => {
    setSelectedSubject(subject);
    setEditFormData({
      name: subject.name || '',
      code: subject.code || '',
      description: subject.description || '',
      teacher: subject.teacher?._id || subject.teacher || '',
      schedule: {
        day: subject.schedule?.day || '',
        startTime: subject.schedule?.startTime || '',
        endTime: subject.schedule?.endTime || '',
      },
    });
    setEditErrors({});
    setEditDialogOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    if (name === 'schedule.day' && value === '') {
      setEditFormData(prev => ({ ...prev, schedule: { day: '', startTime: '', endTime: '' } }));
      return;
    }
    if (name.startsWith('schedule.')) {
      const field = name.split('.')[1];
      setEditFormData(prev => ({ ...prev, schedule: { ...prev.schedule, [field]: value } }));
    } else {
      setEditFormData(prev => ({ ...prev, [name]: value }));
    }
    if (editErrors[name]) setEditErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateEdit = () => {
    const e = {};
    if (!editFormData.name.trim()) e.name = 'El nombre es requerido';
    if (!editFormData.code.trim()) e.code = 'El código es requerido';
    else if (!/^[A-Za-z0-9]+$/.test(editFormData.code.trim())) e.code = 'Solo letras y números';
    if (!editFormData.description.trim()) e.description = 'La descripción es requerida';
    if (!editFormData.teacher) e.teacher = 'Debe seleccionar un profesor';
    const { day, startTime, endTime } = editFormData.schedule;
    const parts = [day, startTime, endTime];
    if (parts.some(Boolean) && !parts.every(Boolean)) e.schedule = 'Complete todos los campos o déjelos vacíos';
    setEditErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSaveEdit = async () => {
    if (!validateEdit()) return;
    setSaving(true);
    try {
      const payload = {
        name: editFormData.name.trim(),
        code: editFormData.code.trim().toUpperCase(),
        description: editFormData.description.trim(),
        teacher: editFormData.teacher,
      };
      const { day, startTime, endTime } = editFormData.schedule;
      if (day && startTime && endTime) payload.schedule = { day, startTime, endTime };
      await updateSubject(selectedSubject._id, payload);
      toast.success('Materia actualizada exitosamente');
      setEditDialogOpen(false);
      loadSubjects();
    } catch (error) {
      toast.error(error.message || 'Error al actualizar la materia');
    } finally {
      setSaving(false);
    }
  };

  // ── DELETE ──
  const handleDeleteClick = (subject) => {
    setSelectedSubject(subject);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    setSaving(true);
    try {
      await deleteSubject(selectedSubject._id);
      toast.success('Materia eliminada exitosamente');
      setDeleteDialogOpen(false);
      loadSubjects();
    } catch (error) {
      toast.error(error.message || 'Error al eliminar la materia');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} mb={3} color="#0A1A2F">Materias</Typography>

      {canManageSubject && <SubjectForm onSuccess={() => setRefreshKey(k => k + 1)} />}

      {subjects.length === 0 && (
        <Typography color="text.secondary">No hay materias disponibles.</Typography>
      )}

      <Grid container spacing={3}>
        {subjects.map(subject => (
          <Grid item xs={12} md={6} key={subject._id}>
            <Card
              sx={{
                borderRadius: 2,
                boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                borderLeft: '4px solid #2563eb',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(37,99,235,0.15)' },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight={700} color="#0A1A2F">{subject.name}</Typography>
                    <Typography variant="caption" sx={{ color: '#2563eb', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>
                      {subject.code}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {canManageSubject && (
                      <IconButton onClick={() => handleEditClick(subject)} size="small"
                        sx={{ color: '#2563eb', '&:hover': { bgcolor: 'rgba(37,99,235,0.08)' } }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
                    {canDeleteSubject && (
                      <IconButton onClick={() => handleDeleteClick(subject)} size="small"
                        sx={{ color: '#ef4444', '&:hover': { bgcolor: 'rgba(239,68,68,0.08)' } }}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                </Box>

                {/* Descripción */}
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
                  {subject.description}
                </Typography>

                {/* Chips */}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {subject.schedule?.day && (
                    <Chip
                      label={`${subject.schedule.day} ${subject.schedule.startTime}–${subject.schedule.endTime}`}
                      size="small"
                      sx={{ bgcolor: '#f0fdf4', color: '#16a34a', fontWeight: 500, border: '1px solid #bbf7d0' }}
                    />
                  )}
                </Box>

                {/* Profesor */}
                <Box sx={{ pt: 1.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>Profesor: </Typography>
                    <Typography variant="caption" fontWeight={700} color="#0A1A2F">
                      {subject.teacher?.name || 'Sin asignar'}
                    </Typography>
                  </Box>

                  {/* Acciones según rol */}
                  {isStudent && (
                    isEnrolled(subject) ? (
                      <Chip
                        icon={<SchoolIcon sx={{ fontSize: '0.9rem !important' }} />}
                        label="Inscripto"
                        size="small"
                        sx={{ bgcolor: '#eff6ff', color: '#2563eb', fontWeight: 600, border: '1px solid #bfdbfe' }}
                      />
                    ) : (
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleEnroll(subject)}
                        disabled={!!enrolling[subject._id]}
                        sx={{
                          background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                          textTransform: 'none',
                          fontSize: '0.75rem',
                          px: 1.5,
                          py: 0.5,
                        }}
                      >
                        {enrolling[subject._id] ? <CircularProgress size={14} sx={{ color: 'white' }} /> : 'Inscribirse'}
                      </Button>
                    )
                  )}

                  {canManageSubject && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<GroupIcon sx={{ fontSize: '0.9rem !important' }} />}
                      onClick={() => { setViewingSubject(subject); setStudentsDialogOpen(true); }}
                      sx={{ textTransform: 'none', fontSize: '0.75rem', px: 1.5, py: 0.5, borderColor: '#2563eb', color: '#2563eb' }}
                    >
                      {subject.students?.length || 0} alumnos
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Diálogo Editar */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Editar Materia</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Nombre" name="name" value={editFormData.name} onChange={handleEditChange}
                error={!!editErrors.name} helperText={editErrors.name} required inputProps={{ autoComplete: 'off' }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Código" name="code" value={editFormData.code} onChange={handleEditChange}
                error={!!editErrors.code} helperText={editErrors.code} required
                inputProps={{ autoComplete: 'off', style: { textTransform: 'uppercase' } }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Descripción" name="description" value={editFormData.description}
                onChange={handleEditChange} error={!!editErrors.description} helperText={editErrors.description}
                multiline rows={3} required inputProps={{ autoComplete: 'off' }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!editErrors.teacher}>
                <InputLabel>Profesor</InputLabel>
                <Select name="teacher" value={editFormData.teacher} label="Profesor" onChange={handleEditChange}>
                  {teachers.map(t => (
                    <MenuItem key={t._id} value={t._id}>{t.name} {t.department ? `(${t.department})` : ''}</MenuItem>
                  ))}
                </Select>
                {editErrors.teacher && <Typography variant="caption" color="error" sx={{ ml: 1.75, mt: 0.5 }}>{editErrors.teacher}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12}><Typography variant="subtitle2" color="text.secondary">Horario (opcional)</Typography></Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Día</InputLabel>
                <Select name="schedule.day" value={editFormData.schedule.day} label="Día" onChange={handleEditChange}>
                  <MenuItem value=""><em>Sin especificar</em></MenuItem>
                  {daysOfWeek.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Hora inicio" name="schedule.startTime" type="time"
                value={editFormData.schedule.startTime} onChange={handleEditChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Hora fin" name="schedule.endTime" type="time"
                value={editFormData.schedule.endTime} onChange={handleEditChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            {editErrors.schedule && <Grid item xs={12}><Typography variant="caption" color="error">{editErrors.schedule}</Typography></Grid>}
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
          <Typography>¿Eliminar la materia <strong>{selectedSubject?.name}</strong>? Esta acción no se puede deshacer.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleConfirmDelete} variant="contained" color="error" disabled={saving}>
            {saving ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Ver Alumnos */}
      <Dialog open={studentsDialogOpen} onClose={() => setStudentsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <GroupIcon sx={{ color: '#2563eb' }} />
            Alumnos inscriptos — {viewingSubject?.name}
          </Box>
        </DialogTitle>
        <DialogContent>
          {!viewingSubject?.students?.length ? (
            <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
              No hay alumnos inscriptos en esta materia.
            </Typography>
          ) : (
            <List disablePadding>
              {viewingSubject.students.map((s, i) => (
                <Box key={s._id}>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary={<Typography fontWeight={600}>{s.name}</Typography>}
                      secondary={
                        <Box>
                          <Typography variant="caption" color="text.secondary">{s.email}</Typography>
                          {s.studentId && (
                            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                              · Legajo: {s.studentId}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                  </ListItem>
                  {i < viewingSubject.students.length - 1 && <Divider />}
                </Box>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStudentsDialogOpen(false)} variant="contained">Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
