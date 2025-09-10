# Docker Monitoring Dashboard

A comprehensive React-based dashboard for monitoring Docker containers, images, volumes, and system information.

## Features

- Real-time monitoring of Docker environment
- Tab-based navigation for different views
- Auto-refresh functionality (every 30 seconds)
- Error detection and reporting
- Responsive design with clean UI components
- Detailed statistics and visualizations

## Components

The dashboard is composed of several key components:

1. **Container Overview**: Summary of running containers
2. **System Statistics**: Key metrics and statistics
3. **Docker Images**: Information about Docker images
4. **Volumes Overview**: Details about Docker volumes
5. **System Information**: System-level information
6. **Container Details**: In-depth container information

## Usage

To use this dashboard in your application:

1. Ensure you have all the required UI components from your component library
2. Make sure the API endpoint (`http://localhost:5001/extended_monitoring`) is available
3. Import and use the Dashboard component in your application

## Data Structure

The dashboard expects data in the following format:

```typescript
interface MonitoringData {
  collection_start: number
  collection_time_seconds: number
  docker_data: {
    container_details: Record<string, any>
    containers: any[]
    images: any[]
    volumes: any[]
  }
  errors: string[]
  statistics: {
    container_count: number
    container_states: Record<string, number>
    image_count: number
    image_repositories: string[]
    mount_types: string[]
    network_modes: string[]
    running_containers: number
    stopped_containers: number
    total_image_size: number
    volume_count: number
  }
  system_info: Record<string, any>
  timestamp: string
}
```

## Customization

You can customize the dashboard by:

1. Modifying the refresh interval (currently set to 30 seconds)
2. Adjusting the layout and styling in the component
3. Adding or removing tabs based on your needs
4. Customizing the data visualization components

## API Integration

The dashboard fetches data from `http://localhost:5001/extended_monitoring`. Ensure this endpoint is available and returns data in the expected format.

## Dependencies

This component uses the following dependencies:

- React hooks: `useState`, `useEffect`
- UI Components: `Card`, `Badge`, `Tabs`, `Alert`, `Button`
- Icons: `Loader2`, `RefreshCw` from Lucide React

## Error Handling

The dashboard includes comprehensive error handling:

- Displays loading states during data fetching
- Shows error messages when data fetching fails
- Includes a retry button for failed requests
- Displays system errors reported by the API

## Auto-Refresh

The dashboard automatically refreshes data every 30 seconds. This interval can be adjusted by modifying the `setInterval` call in the `useEffect` hook.

## Tabs Navigation

The dashboard uses a tab-based navigation system with the following tabs:

1. **Overview**: Summary view with key statistics and container overview
2. **Containers**: Detailed view of all containers
3. **Details**: In-depth container details
4. **Images**: Docker images information
5. **Volumes**: Docker volumes overview
6. **System**: System information

### Containers

![alt text](docker-monitoring-dashboard-apis/screenshots/docker-monitoring-dashboard-containers.png)

### Details

![alt text](docker-monitoring-dashboard-apis/screenshots/docker-monitoring-dashboard-overview.png)

### Images

![alt text](docker-monitoring-dashboard-apis/screenshots/docker-monitoring-dashboard-images.png)

### Volumes

![alt text](docker-monitoring-dashboard-apis/screenshots/docker-monitoring-dashboard-volumes.png)


## Styling

The dashboard uses a responsive grid layout with Tailwind CSS classes for styling. Key layout classes include:

- `container mx-auto p-6`: Main container
- `grid grid-cols-1 md:grid-cols-3 gap-4`: Grid layout for cards
- `space-y-6`: Vertical spacing between sections
