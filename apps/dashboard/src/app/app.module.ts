import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AppComponent } from './app.component';
import { LoginComponent } from './login.component';
import { TasksComponent } from './tasks.component';
import { AuthInterceptor } from './services/auth.interceptor';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { NgChartsModule } from 'ng2-charts';

@NgModule({
  declarations: [AppComponent, LoginComponent, TasksComponent],
  imports: [BrowserModule, FormsModule, HttpClientModule, DragDropModule, NgChartsModule],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
