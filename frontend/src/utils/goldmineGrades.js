export const GOLDMINE_GRADES = [
  { code: 'M', label: 'M (Mint)', desc: 'Nuevo, perfecto y sin uso (generalmente sellado)' },
  { code: 'NM', label: 'NM (Near Mint)', desc: 'Como nuevo, prácticamente sin marcas ni ruido' },
  { code: 'VG+', label: 'VG+ (Very Good Plus)', desc: 'Excelente usado; marcas leves que no afectan el sonido' },
  { code: 'VG', label: 'VG (Very Good)', desc: 'Uso visible; leve ruido en pasajes suaves, no salta' },
  { code: 'G+', label: 'G+ (Good Plus)', desc: 'Reproduce sin saltar pero con ruido constante o desgaste notorio' },
  { code: 'G', label: 'G (Good)', desc: 'Desgaste fuerte y ruido notorio; funda con roturas o escrituras' },
  { code: 'F', label: 'F (Fair)', desc: 'Muy dañado, puede saltar o estar doblado' },
  { code: 'P', label: 'P (Poor)', desc: 'Estado deficiente; solo valor coleccionable mínimo' },
  { code: 'POR_CONFIRMAR', label: 'Por confirmar', desc: 'Pendiente de evaluación visual/auditiva' }
];

export function getGoldmineInfo(code) {
  return (
    GOLDMINE_GRADES.find((g) => g.code === code) || {
      code: code || 'M',
      label: code || 'M',
      desc: 'Sin descripción adicional'
    }
  );
}
