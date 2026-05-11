import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';
import { DocumentResponse, PatientResponse } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-document-vault',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './document-vault.component.html',
  styleUrls: ['./document-vault.component.scss']
})
export class DocumentVaultComponent implements OnInit {
  private authService = inject(AuthService);
  private patientService = inject(PatientService);

  patient = signal<PatientResponse | null>(null);
  documents = signal<DocumentResponse[]>([]);
  loading = signal(true);
  uploading = signal(false);
  error = signal('');
  success = signal('');
  docType = 'IDProof';
  selectedFile: File | null = null;

  ngOnInit(): void {
    this.loadDocuments();
  }

  loadDocuments(): void {
    const user = this.authService.currentUser();
    if (!user) {
      this.error.set('Sign in again to upload documents.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.patientService.getByUserId(user.userID).subscribe({
      next: (patient) => {
        this.patient.set(patient);
        this.patientService.getDocuments(this.patientService.getPatientId(patient)).subscribe({
          next: (documents) => {
            this.documents.set(documents);
            this.loading.set(false);
          },
          error: (err) => {
            this.error.set(normalizeError(err).message);
            this.loading.set(false);
          },
        });
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.loading.set(false);
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
    this.error.set('');
    this.success.set('');
  }

  // uploadDocument(): void {
  //   const patient = this.patient();
  //   if (!patient || !this.selectedFile) {
  //     this.error.set('Choose a document file before uploading.');
  //     return;
  //   }

  //   if (this.documents().length > 0) {
  //     this.error.set('Only one patient document can be uploaded.');
  //     return;
  //   }

  //   this.uploading.set(true);
  //   this.error.set('');
  //   this.success.set('');
  //   this.patientService
  //     .uploadDocument({
  //       patientID: this.patientService.getPatientId(patient),
  //       docType: this.docType,
  //       fileURI: this.selectedFile.name,
  //     })
  //     .subscribe({
  //       next: (document) => {
  //         this.documents.set([document]);
  //         this.uploading.set(false);
  //         this.success.set('Document uploaded successfully.');
  //         this.selectedFile = null;
  //       },
  //       error: (err) => {
  //         this.error.set(normalizeError(err).message);
  //         this.uploading.set(false);
  //       },
  //     });
  // }

  uploadDocument(): void {
  const patient = this.patient();
  if (!patient || !this.selectedFile) return;

  this.uploading.set(true);

  // 1. Initialize the Reader
  const reader = new FileReader();

  // 2. Define what happens when reading is finished
  reader.onload = () => {
    const base64String = reader.result as string;

    // 3. Send the string to your existing DB
    this.patientService.uploadDocument({
      patientID: this.patientService.getPatientId(patient),
      docType: this.docType,
      fileURI: base64String // The string is sent as the "URI"
    }).subscribe({
      next: (res) => {
        this.documents.set([res]);
        this.uploading.set(false);
        this.success.set('File converted and stored in Database!');
      },
      error: (err) => {
        this.error.set('Database storage failed.');
        this.uploading.set(false);
      }
    });
  };

  // 4. Start the reading process
  reader.readAsDataURL(this.selectedFile);
}
}
