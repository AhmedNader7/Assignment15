export {};

class User {
  public readonly id: number;
  protected name: string;
  private email: string;
  private password: string;
  protected phone: string;
  private age: number;

  // Aggregation: User keeps references to externally created NoteBook objects.
  // The notebooks can exist independently of the user lifecycle.
  private noteBooks: NoteBook[];

  constructor(
    id: number,
    name: string,
    email: string,
    password: string,
    phone: string,
    age: number,
    noteBooks: NoteBook[] = [],
  ) {
    if (age < 18 || age > 60) {
      throw new Error("Age must be between 18 and 60.");
    }

    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.phone = phone;
    this.age = age;
    this.noteBooks = [...noteBooks];
  }

  public addNoteBook(noteBook: NoteBook): void {
    this.noteBooks.push(noteBook);
  }

  public removeNoteBook(noteBookId: number): boolean {
    const index: number = this.noteBooks.findIndex(
      (noteBook: NoteBook): boolean => noteBook.id === noteBookId,
    );

    if (index === -1) {
      return false;
    }

    this.noteBooks.splice(index, 1);
    return true;
  }

  public getNoteBooks(): NoteBook[] {
    return [...this.noteBooks];
  }

  public getEmail(): string {
    return this.email;
  }

  public getAge(): number {
    return this.age;
  }

  public displayInfo(): void {
    console.log(
      `User ID: ${this.id} | Name: ${this.name} | Email: ${this.email} | Phone: ${this.phone} | Age: ${this.age}`,
    );
  }
}

interface AddNotePayload {
  title: string;
  content: string;
  author: User;
}

interface RemoveNotePayload {
  noteId: number;
}

// Inheritance: Admin derives from User and inherits all user properties/behavior.
class Admin extends User {
  public manageNotes(
    noteBook: NoteBook,
    action: "add",
    payload: AddNotePayload,
  ): Note;
  public manageNotes(
    noteBook: NoteBook,
    action: "remove",
    payload: RemoveNotePayload,
  ): boolean;
  public manageNotes(
    noteBook: NoteBook,
    action: "add" | "remove",
    payload: AddNotePayload | RemoveNotePayload,
  ): Note | boolean {
    if (action === "add") {
      const addPayload: AddNotePayload = payload as AddNotePayload;
      return noteBook.addNote(
        addPayload.title,
        addPayload.content,
        addPayload.author,
      );
    }

    const removePayload: RemoveNotePayload = payload as RemoveNotePayload;
    return noteBook.removeNote(removePayload.noteId);
  }
}

class Note {
  public readonly id: number;
  public title: string;
  public content: string;
  public readonly userId: number;

  // Association: A note is linked to a User who authored it.
  private readonly author: User;

  constructor(id: number, title: string, content: string, author: User) {
    this.id = id;
    this.title = title;
    this.content = content;
    this.author = author;
    this.userId = author.id;
  }

  public getAuthor(): User {
    return this.author;
  }

  public preview(): string {
    return `${this.content.slice(0, 50)}...`;
  }
}

class NoteBook {
  public readonly id: number;
  public name: string;

  // Composition: NoteBook owns the lifecycle of Note objects it contains.
  // Notes are created and removed only through NoteBook methods.
  private readonly notes: Note[];
  private nextNoteId: number;

  constructor(id: number, name: string) {
    this.id = id;
    this.name = name;
    this.notes = [];
    this.nextNoteId = 1;
  }

  public addNote(title: string, content: string, author: User): Note {
    const note: Note = new Note(this.nextNoteId, title, content, author);
    this.notes.push(note);
    this.nextNoteId += 1;
    return note;
  }

  public removeNote(noteId: number): boolean {
    const index: number = this.notes.findIndex(
      (note: Note): boolean => note.id === noteId,
    );

    if (index === -1) {
      return false;
    }

    this.notes.splice(index, 1);
    return true;
  }

  public getNotes(): Note[] {
    return [...this.notes];
  }
}

class Storage<T> {
  private readonly items: T[];

  constructor() {
    this.items = [];
  }

  public addItem(item: T): void {
    this.items.push(item);
  }

  public removeItem(item: T): void {
    const index: number = this.items.indexOf(item);
    if (index !== -1) {
      this.items.splice(index, 1);
    }
  }

  public getAllItems(): T[] {
    return [...this.items];
  }
}

// -------------------------
// Integration Example
// -------------------------
const personalNoteBook: NoteBook = new NoteBook(1, "Personal Notebook");
const studyNoteBook: NoteBook = new NoteBook(2, "Study Notebook");

const userAhmed: User = new User(
  101,
  "Ahmed Nader",
  "ahmed@example.com",
  "P@ssword123",
  "01226692062",
  25,
  [personalNoteBook],
);

userAhmed.addNoteBook(studyNoteBook);
userAhmed.displayInfo();

const systemAdmin: Admin = new Admin(
  1,
  "System Admin",
  "admin@example.com",
  "AdminSecure@123",
  "01000000000",
  35,
);

const addedNote: Note = systemAdmin.manageNotes(personalNoteBook, "add", {
  title: "OOP Assignment",
  content:
    "Complete TypeScript OOP assignment with inheritance, composition, aggregation, and association relationships.",
  author: userAhmed,
});

console.log(`Note Preview: ${addedNote.preview()}`);
console.log(`Note Author Email: ${addedNote.getAuthor().getEmail()}`);

const removedByAdmin: boolean = systemAdmin.manageNotes(
  personalNoteBook,
  "remove",
  {
    noteId: addedNote.id,
  },
);

console.log(`Admin removed note: ${removedByAdmin}`);
console.log(
  `Total Notes in Personal Notebook: ${personalNoteBook.getNotes().length}`,
);

const noteBookStorage: Storage<NoteBook> = new Storage<NoteBook>();
noteBookStorage.addItem(personalNoteBook);
noteBookStorage.addItem(studyNoteBook);
console.log(`Stored Notebooks: ${noteBookStorage.getAllItems().length}`);

const userStorage: Storage<User> = new Storage<User>();
userStorage.addItem(userAhmed);
userStorage.addItem(systemAdmin);
console.log(`Stored Users: ${userStorage.getAllItems().length}`);
