import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { DatabaseService } from '../../services/database'; 
import { Event } from '../../models/event.model';
import { Observable, from } from 'rxjs';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap, map } from 'rxjs/operators';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './event-list.html',
  styleUrls: ['./event-list.css']
})
export class EventListComponent implements OnInit {
  private dbService = inject(DatabaseService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  events$!: Observable<Event[] | null>;
  activeFilter: 'all' | 'upcoming' | 'past' = 'upcoming';

  ngOnInit() {
    this.events$ = this.route.queryParams.pipe(
      map(params => {
        this.activeFilter = (params['status'] as any) || 'upcoming';
        return this.activeFilter;
      }),
      switchMap(filter => from(this.dbService.getAllEvents(filter)))
    );
  }

  setFilter(status: 'all' | 'upcoming' | 'past') {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { status },
      queryParamsHandling: 'merge'
    });
  }
}
