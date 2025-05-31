export type Props<T> = {
    title: string;
    data: T[];
    total: number;
    searchQuery: string;
    onSearch: (text: string) => void;
    isLoading: boolean;
    renderItem: (item: T, index: number) => React.ReactNode;
    emptyMessage: string;
    illustrationSource: any;
    navigation: any;
};