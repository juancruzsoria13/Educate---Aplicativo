import { useState, useEffect } from 'react';
import {
  Box, TextField, Select, MenuItem, Button, FormControl, InputLabel,
  Paper, Typography, Grid,
} from '@mui/material';
import { createSubject } from '../../services/subjectServices';
import { getUsers } from '../../services/userServices';
import { toast } from 'sonner';

export default function SubjectForm({ onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    teacher: '',
    schedule: { day: '', startTime: '', endTime: '' },
  });
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [errors, setErrors] = useState({});

  const daysOfWeek = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  useEffect(() => {
    const loadTeachers = async () => {
      try {
        setLoadingTeachers(true);
        const response = await getUsers();
        setTeachers((response.data || []).filter(u => u.role === 'teacher'));
      } catch {
        toast.error('Error al cargar profesores');
      } finally {
        setLoadingTeachers(false);
      }
    };
    loadTeachers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'schedule.day' && value === '') {
      setFormData(prev => ({ ...prev, schedule: { day: '', startTime: '', endTime: '' } }));
      return;
    }

    if (name.startsWith('schedule.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({ ...prev, schedule: { ...prev.schedule, [field]: value } }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'El nombre es requerido';
    if (!formData.code.trim()) e.code = 'El código es requerido';
    else if (!/^[A-Za-z0-9]+$/.test(formData.code.trim())) e.code = 'Solo letras y números';
    if (!formData.description.trim()) e.description = 'La descripción es requerida';
    if (!formData.teacher) e.teacher = 'Debe seleccionar un profesor';
    const { day, startTime, endTime } = formData.schedule;
    const parts = [day, startTime, endTime];
    if (parts.some(Boolean) && !parts.every(Boolean)) e.schedule = 'Complete todos los campos del horario o déjelos vacíos';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        description: formData.description.trim(),
        teacher: formData.teacher,
      };
      if (formData.schedule.day && formData.schedule.startTime && formData.schedule.endTime) {
        payload.schedule = { ...formData.schedule };
      }
      await createSubject(payload);
      toast.success('Materia creada exitosamente');
      setFormData({ name: '', code: '', description: '', teacher: '', schedule: { day: '', startTime: '', endTime: '' } });
      setErrors({});
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error(error.message || 'Error al crear la materia');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
      <Typography variant="h6" fontWeight={700} mb={2}>Crear Nueva Materia</Typography>
      <form onSubmit={handleSubmit} autoComplete="off">
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label="Nombre" name="name" value={formData.name} onChange={handleChange}
              error={!!errors.name} helperText={errors.name} required inputProps={{ autoComplete: 'off' }} />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label="Código" name="code" value={formData.code} onChange={handleChange}
              error={!!errors.code} helperText={errors.code} required
              inputProps={{ autoComplete: 'off', style: { textTransform: 'uppercase' } }} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Descripción" name="description" value={formData.description}
              onChange={handleChange} error={!!errors.description} helperText={errors.description}
              multiline rows={3} required inputProps={{ autoComplete: 'off' }} />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth required error={!!errors.teacher}>
              <InputLabel>Profesor</InputLabel>
              <Select name="teacher" value={formData.teacher} label="Profesor" onChange={handleChange} disabled={loadingTeachers}>
                {loadingTeachers ? (
                  <MenuItem value="">Cargando...</MenuItem>
                ) : teachers.length === 0 ? (
                  <MenuItem value="">Sin profesores disponibles</MenuItem>
                ) : teachers.map(t => (
                  <MenuItem key={t._id} value={t._id}>
                    {t.name} {t.department ? `(${t.department})` : ''}
                  </MenuItem>
                ))}
              </Select>
              {errors.teacher && <Typography variant="caption" color="error" sx={{ ml: 1.75, mt: 0.5 }}>{errors.teacher}</Typography>}
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Horario (opcional)</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Día</InputLabel>
              <Select name="schedule.day" value={formData.schedule.day} label="Día" onChange={handleChange}>
                <MenuItem value=""><em>Sin especificar</em></MenuItem>
                {daysOfWeek.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField fullWidth label="Hora inicio" name="schedule.startTime" type="time"
              value={formData.schedule.startTime} onChange={handleChange} InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField fullWidth label="Hora fin" name="schedule.endTime" type="time"
              value={formData.schedule.endTime} onChange={handleChange} InputLabelProps={{ shrink: true }} />
          </Grid>
          {errors.schedule && (
            <Grid item xs={12}>
              <Typography variant="caption" color="error">{errors.schedule}</Typography>
            </Grid>
          )}

          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" variant="contained" disabled={loading}
                sx={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', textTransform: 'none', fontWeight: 600, px: 3 }}>
                {loading ? 'Creando...' : 'Crear Materia'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
}
