// import { CommonModule } from '@angular/common';
// import { Component, OnInit, computed, inject, signal } from '@angular/core';
// import { LucideAngularModule } from 'lucide-angular';
// import { DocumentResponse } from '../../../core/models/api.models';
// import { normalizeError } from '../../../core/helpers/error.helper';
// import { PatientService } from '../../../core/services/patient.service';

// @Component({
//   selector: 'app-document-approvals',
//   standalone: true,
//   imports: [CommonModule, LucideAngularModule],
//   templateUrl: './document-approvals.component.html',
//   styleUrl: './document-approvals.component.scss',
// })
// export class DocumentApprovalsComponent implements OnInit {
//   private patientService = inject(PatientService);

//   documents = signal<DocumentResponse[]>([]);
//   loading = signal(true);
//   error = signal('');
//   actionLoading = signal<number | null>(null);

//   pendingCount = computed(
//     () =>
//       this.documents().filter((doc) => doc.verificationStatus?.toUpperCase() === 'PENDING').length,
//   );

//   ngOnInit(): void {
//     this.loadDocuments();
//   }

//   loadDocuments(): void {
//     this.loading.set(true);
//     this.error.set('');
//     this.patientService.getAllDocuments().subscribe({
//       next: (documents) => {
//         this.documents.set(documents);
//         this.loading.set(false);
//       },
//       error: (err) => {
//         this.error.set(normalizeError(err).message);
//         this.loading.set(false);
//       },
//     });
//   }

//   updateStatus(documentId: number, status: 'APPROVED' | 'REJECTED'): void {
//     this.actionLoading.set(documentId);
//     this.error.set('');
//     this.patientService.updateDocumentStatus(documentId, { status }).subscribe({
//       next: (updated) => {
//         this.documents.update((documents) =>
//           documents.map((doc) => (doc.documentID === updated.documentID ? updated : doc)),
//         );
//         this.actionLoading.set(null);
//       },
//       error: (err) => {
//         this.error.set(normalizeError(err).message);
//         this.actionLoading.set(null);
//       },
//     });
//   }

//   getStatusBadgeClass(status: string): string {
//     switch (status?.toUpperCase()) {
//       case 'APPROVED':
//         return 'bg-success-subtle text-success';
//       case 'REJECTED':
//         return 'bg-danger-subtle text-danger';
//       case 'PENDING':
//         return 'bg-warning-subtle text-warning';
//       default:
//         return 'bg-secondary-subtle text-secondary';
//     }
//   }
// }


import { CommonModule } from '@angular/common';

import { Component, OnInit, computed, inject, signal } from '@angular/core';

import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

import { LucideAngularModule } from 'lucide-angular';

import { map, switchMap } from 'rxjs';

import { DocumentResponse } from '../../../core/models/api.models';

import { normalizeError } from '../../../core/helpers/error.helper';

import { PatientService } from '../../../core/services/patient.service';

import { UserService } from '../../../core/services/user.service';

import { AuthService } from '../../../core/services/auth.service';



@Component({

  selector: 'app-document-approvals',

  standalone: true,

  imports: [CommonModule, LucideAngularModule],

  templateUrl: './document-approvals.component.html',

  styleUrl: './document-approvals.component.scss',

})

export class DocumentApprovalsComponent implements OnInit {

  private patientService = inject(PatientService);

  private userService = inject(UserService);

  private authService = inject(AuthService);

  private sanitizer = inject(DomSanitizer);



  documents = signal<DocumentResponse[]>([]);

  loading = signal(true);

  error = signal('');

  actionLoading = signal<number | null>(null);

  previewDoc = signal<DocumentResponse | null>(null);



  pendingCount = computed(

    () =>

      this.documents().filter(

        (doc) => doc.verificationStatus?.toUpperCase() === 'PENDING'

      ).length

  );



  ngOnInit(): void {

    this.loadDocuments();

  }



  loadDocuments(): void {

    this.loading.set(true);

    this.error.set('');

    this.patientService.getAllDocuments().subscribe({

      next: (documents) => {

        this.documents.set(documents.filter((doc)=>doc.verificationStatus?.toUpperCase() === 'PENDING'));

        this.loading.set(false);

      },

      error: (err) => {

        this.error.set(normalizeError(err).message);

        this.loading.set(false);

      },

    });

  }



  openPreview(doc: DocumentResponse): void {

    this.previewDoc.set(doc);

  }



  closePreview(): void {

    this.previewDoc.set(null);

  }



  isImage(fileURI: string): boolean {

    return fileURI?.startsWith('data:image');

  }



  isPDF(fileURI: string): boolean {

    return fileURI?.startsWith('data:application/pdf');

  }



  getSafeUrl(fileURI: string): SafeUrl {

    return this.sanitizer.bypassSecurityTrustUrl(fileURI);

  }



  getSafeResourceUrl(fileURI: string): SafeUrl {

    return this.sanitizer.bypassSecurityTrustResourceUrl(fileURI);

  }



  updateStatus(documentId: number, status: 'APPROVED' | 'REJECTED'): void {

    const doc = this.documents().find((d) => d.documentID === documentId);

    if (!doc) return;



    const adminId = this.authService.currentUser()?.userID ?? 0;



    this.actionLoading.set(documentId);

    this.error.set('');



    this.patientService

      .updateDocumentStatus(documentId, { status })

      .pipe(

        // Step 2: get patient record to retrieve userId

        switchMap((updatedDoc) =>

          this.patientService.getById(doc.patientID).pipe(

            // Step 3: call userService.updateStatus with patient's userId

            switchMap((patient) =>

              this.userService

                .updateStatus(

                  patient.userID ?? patient.userId ?? 0,

                  adminId,

                  { status }

                )

                .pipe(map(() => updatedDoc)) // pass updatedDoc forward

            )

          )

        )

      )

      .subscribe({

        next: (updatedDoc) => {

          // Update document in list

          this.documents.update((docs) =>

            docs.filter((d) =>

              d.documentID !== updatedDoc.documentID

            )

          );

          // Update preview modal if open

          if (this.previewDoc()?.documentID === updatedDoc.documentID) {

            this.closePreview();

          }

          this.actionLoading.set(null);

        },

        error: (err) => {

          this.error.set(normalizeError(err).message);

          this.actionLoading.set(null);

        },

      });

  }



  getStatusBadgeClass(status: string): string {

    switch (status?.toUpperCase()) {

      case 'APPROVED':

        return 'bg-success-subtle text-success';

      case 'REJECTED':

        return 'bg-danger-subtle text-danger';

      case 'PENDING':

        return 'bg-warning-subtle text-warning';

      default:

        return 'bg-secondary-subtle text-secondary';

    }

  }

}



