// ============================================================
// STUDENT ROSTER
// This is the fixed list of 22 students.
// If a name is spelled wrong, fix it here AND in supabase/seed.sql.
// ============================================================

export interface StudentInfo {
  id: number;
  name: string;
  className: string;
}

export const STUDENTS: StudentInfo[] = [
  { id: 1, name: 'W.Vihangi Thathsarani', className: '10 A' },
  { id: 2, name: 'S.R.Sithumi Kaweesha', className: '10 A' },
  { id: 3, name: 'K.H.Vishmi Sankalpana', className: '10 E' },
  { id: 4, name: 'A.Hiruni Imansha', className: '10 B' },
  { id: 5, name: 'D.A.Aishcharya', className: '10 B' },
  { id: 6, name: 'G.D.N.Wisula Sathsarana', className: '10 B' },
  { id: 7, name: 'E.W.Kinaru Kashintha', className: '10 E' },
  { id: 8, name: 'G.A.Imash Dewinda', className: '10 E' },
  { id: 9, name: 'S.Didula Sasmitha', className: '10 E' },
  { id: 10, name: 'M.A.kaveesha Gimhana', className: '10 C' },
  { id: 11, name: 'K.P.Wikum Chamod', className: '10 C' },
  { id: 12, name: 'H.K.Savinu Nethsara', className: '10 A' },
  { id: 13, name: 'G.A.Najana Nilupul', className: '10 E' },
  { id: 14, name: 'D.B.Januk Nilsara', className: '10 E' },
  { id: 15, name: 'H.W.Akindu Menuja', className: '10 E' },
  { id: 16, name: 'W.Denuka Lakshitha', className: '10 D' },
  { id: 17, name: 'L.A.Shashin Himsara', className: '10 D' },
  { id: 18, name: 'L.Janidu Nirod Malinga', className: '10 E' },
  { id: 19, name: 'M.G.Malinda', className: '09 E' },
  { id: 20, name: 'T.K.G.Thisala', className: '09 A' },
  { id: 21, name: 'E.S.Randu Denuwan', className: '09 B' },
  { id: 22, name: 'W.Deneth Sandaru Nimsara', className: '10 C' },
];
