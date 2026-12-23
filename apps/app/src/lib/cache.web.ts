import AsyncStorage from "@react-native-async-storage/async-storage";
const key = "library.v1";
export const readCache = () => AsyncStorage.getItem(key);
export const writeCache = (data: string) => AsyncStorage.setItem(key, data);
