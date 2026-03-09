import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private baseUrl = 'https://localhost:7177/api';

  constructor(private http: HttpClient) { }

  get<T>(url: string) {
    return this.http.get<T>(`${this.baseUrl}/${url}`);
  }

  post(url: string, body: any) {
    return this.http.post(`${this.baseUrl}/${url}`, body);
  }

  put(url: string, body: any) {
    return this.http.put(`${this.baseUrl}/${url}`, body);
  }

  delete(url: string) {
    return this.http.delete(`${this.baseUrl}/${url}`);
  }

  getDashboardData(role: string) {
    return this.http.get<any>(`${this.baseUrl}/dashboard/${role.toLowerCase()}`);
  }

}
