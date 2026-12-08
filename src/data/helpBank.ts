export type SampleOffer = {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: string;
  type: 'Item' | 'Service' | 'Room';
  status: 'Approved' | 'Pending review';
  photos?: { src: string; alt: string }[];
  roomDetails?: { price: string; availability: string; location: string };
};

export const sampleOffers: SampleOffer[] = [
  {
    id: 'room',
    title: 'Room to rent',
    type: 'Room',
    category: 'Housing',
    description: 'An example room listing for someone looking for a place to stay.',
    icon: '🏠',
    status: 'Approved',
    photos: [
      {
        src: 'https://images.pexels.com/photos/1743229/pexels-photo-1743229.jpeg?auto=compress&cs=tinysrgb&w=800',
        alt: 'Example furnished bedroom',
      },
    ],
    roomDetails: {
      price: '£300 per month',
      availability: 'Available soon',
      location: 'Southampton',
    },
  },
  {
    id: 'chair',
    title: 'Dining chairs',
    type: 'Item',
    category: 'Home',
    description: 'A sample set of chairs for someone setting up a home.',
    icon: '🪑',
    status: 'Approved',
    photos: [
      {
        src: 'https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg?auto=compress&cs=tinysrgb&w=800',
        alt: 'Example dining table and chairs',
      },
    ],
  },
  {
    id: 'books',
    title: "Children's books",
    type: 'Item',
    category: 'Family',
    description: 'A sample collection of books to pass on to another family.',
    icon: '📚',
    status: 'Approved',
  },
  {
    id: 'kettle',
    title: 'Kitchen essentials',
    type: 'Item',
    category: 'Home',
    description: 'A sample selection of household items for a fresh start.',
    icon: '🫖',
    status: 'Approved',
    photos: [
      {
        src: 'https://images.pexels.com/photos/1395967/pexels-photo-1395967.jpeg?auto=compress&cs=tinysrgb&w=800',
        alt: 'Example tableware',
      },
    ],
  },
  {
    id: 'gardening',
    title: 'A hand with gardening',
    type: 'Service',
    category: 'Practical help',
    description: 'Example help with light gardening for a neighbour.',
    icon: '🌱',
    status: 'Approved',
  },
  {
    id: 'moving',
    title: 'Help with moving',
    type: 'Service',
    category: 'Practical help',
    description: 'Example help carrying boxes for a local move.',
    icon: '📦',
    status: 'Pending review',
  },
  {
    id: 'room-pending',
    title: 'Example room offer',
    type: 'Room',
    category: 'Housing',
    description: 'A sample room offer awaiting review.',
    icon: '🏠',
    status: 'Pending review',
    photos: [
      {
        src: 'https://images.pexels.com/photos/1743229/pexels-photo-1743229.jpeg?auto=compress&cs=tinysrgb&w=800',
        alt: 'Example furnished bedroom',
      },
    ],
    roomDetails: {
      price: '£300 per month',
      availability: 'Available soon',
      location: 'Southampton',
    },
  },
];
