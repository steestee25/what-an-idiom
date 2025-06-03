
export type AllCollectionsRouteParams = {
  collections: Array<{
    name: string;
    isPublic: boolean;
    isPersonal: boolean;
    isCollectionVerified: boolean;
  }>;
  totalCollections: number;
};
