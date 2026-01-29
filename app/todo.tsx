import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  Appbar,
  Button,
  List,
  Surface,
  TextInput,
  Dialog,
  Portal,
} from "react-native-paper";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Student = {
  id: string;
  name: string;
  kelas: string;
  jurusan: string;
};

export default function StudentPage() {
  const [students, setStudents] = useState<Student[]>([]);

  const [name, setName] = useState("");
  const [kelas, setKelas] = useState("");
  const [jurusan, setJurusan] = useState("");

  const [visible, setVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [editName, setEditName] = useState("");
  const [editKelas, setEditKelas] = useState("");
  const [editJurusan, setEditJurusan] = useState("");

  async function loadStudents() {
    const data = await AsyncStorage.getItem("students");
    if (data) setStudents(JSON.parse(data));
  }

  useEffect(() => {
    loadStudents();
  }, []);

  async function saveStorage(data: Student[]) {
    setStudents(data);
    await AsyncStorage.setItem("students", JSON.stringify(data));
  }

  async function addStudent() {
    if (!name || !kelas || !jurusan) return;

    const newStudent: Student = {
      id: Math.random().toString(),
      name,
      kelas,
      jurusan,
    };

    const updated = [newStudent, ...students];
    await saveStorage(updated);

    setName("");
    setKelas("");
    setJurusan("");
  }

  async function deleteStudent(id: string) {
    const updated = students.filter((s) => s.id !== id);
    await saveStorage(updated);
  }

  function openEdit(student: Student) {
    setEditId(student.id);
    setEditName(student.name);
    setEditKelas(student.kelas);
    setEditJurusan(student.jurusan);
    setVisible(true);
  }

  async function saveEdit() {
    if (!editId) return;

    const updated = students.map((s) =>
      s.id === editId
        ? {
            ...s,
            name: editName,
            kelas: editKelas,
            jurusan: editJurusan,
          }
        : s
    );

    await saveStorage(updated);
    setVisible(false);
    setEditId(null);
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.Content title="Data Siswa" />
      </Appbar.Header>

      <View style={{ flex: 1, padding: 16, gap: 12 }}>
        <Surface style={{ padding: 16, borderRadius: 12 }}>
          <TextInput
            label="Nama"
            value={name}
            onChangeText={setName}
            mode="outlined"
            style={{ marginBottom: 8 }}
          />
          <TextInput
            label="Kelas"
            value={kelas}
            onChangeText={setKelas}
            mode="outlined"
            style={{ marginBottom: 8 }}
          />
          <TextInput
            label="Jurusan"
            value={jurusan}
            onChangeText={setJurusan}
            mode="outlined"
            style={{ marginBottom: 8 }}
          />
          <Button mode="contained" onPress={addStudent}>
            Tambah Siswa
          </Button>
        </Surface>

        <ScrollView>
          {students.map((s) => (
            <Surface key={s.id} style={{ marginBottom: 10, borderRadius: 10 }}>
              <List.Item
                title={s.name}
                description={`Kelas: ${s.kelas} | Jurusan: ${s.jurusan}`}
                right={() => (
                  <View>
                    <Button onPress={() => openEdit(s)}>Edit</Button>
                    <Button onPress={() => deleteStudent(s.id)}>Hapus</Button>
                  </View>
                )}
              />
            </Surface>
          ))}
        </ScrollView>
      </View>

      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Edit Siswa</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Nama"
              value={editName}
              onChangeText={setEditName}
              mode="outlined"
              style={{ marginBottom: 8 }}
            />
            <TextInput
              label="Kelas"
              value={editKelas}
              onChangeText={setEditKelas}
              mode="outlined"
              style={{ marginBottom: 8 }}
            />
            <TextInput
              label="Jurusan"
              value={editJurusan}
              onChangeText={setEditJurusan}
              mode="outlined"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVisible(false)}>Batal</Button>
            <Button onPress={saveEdit}>Simpan</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}
