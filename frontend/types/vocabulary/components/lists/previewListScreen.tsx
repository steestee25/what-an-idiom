export type PreviewListScreenProps = {
    title: string;
    items: any[];
    type: 'idiom' | 'collection';
    onItemPress: (item: any, index: number) => void;
    onLoadAllPress: () => void;
};
