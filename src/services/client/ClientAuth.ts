import axios, { AxiosHeaders, AxiosInstance, AxiosRequestConfig } from 'axios';
import { IEq } from '../../interfaces/api/IEq';
import { IEqCategory } from '../../interfaces/api/IEqCategory';
import { IEqType } from '../../interfaces/api/IEqType';
import { CreateEquipmentPayload } from '../../interfaces/api/ICreateEquipmentPayload';
import { ICreateEquipmentResponse } from '../../interfaces/api/ICreateEquipmentResponse';

// ---- Types ( adapt when I can see API doc ) ----
export type EquipmentTypePayload = Record<string, any> | Record<string, any>[];
export type EquipmentPayload = Record<string, any> | Record<string, any>[];
export type CategoryPayload = Record<string, any> | Record<string, any>[];

export class ClientApi {
  private static instance: ClientApi;
  private authAxios: AxiosInstance;
  private apiAxios: AxiosInstance;
  private token: string | null = null;

  private constructor() {
    if (!process.env.API_EMAIL) throw new Error('Missing API_EMAIL environment variable');
    if (!process.env.API_PASSWORD) throw new Error('Missing API_PASSWORD environment variable');
    if (!process.env.API_BASE_URL) throw new Error('Missing API_BASE_URL environment variable');
    if (!process.env.AUTH_BASE_URL) throw new Error('Missing AUTH_BASE_URL environment variable');

    //const baseURL = `${process.env.API_BASE_URL}/`;
    this.authAxios = axios.create({
      baseURL: process.env.AUTH_BASE_URL,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }
    });

    this.apiAxios = axios.create({
      baseURL: process.env.API_BASE_URL,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }
    });

    // ---- Request interceptor: inject Bearer token ----
    this.apiAxios.interceptors.request.use(
      async (config) => {
        if (!this.token) {
          await this.generateToken();
        }
        if (this.token) {
          config.headers = config.headers ?? new AxiosHeaders(); // always set by axios 1
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // ---- Response interceptor: refresh token on 401 ----
    this.apiAxios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 && this.token && error.config) {
          this.token = null;
          await this.generateToken();
          error.config.headers = error.config.headers ?? {};
          error.config.headers.Authorization = `Bearer ${this.token}`;
          return this.apiAxios.request(error.config);
        }
        return Promise.reject(error);
      }
    );
  }

  public static getInstance(): ClientApi {
    if (!ClientApi.instance) ClientApi.instance = new ClientApi();
    return ClientApi.instance;
  }

  public async generateToken() {
    try {
      const response = await this.authAxios.post<{ token: string }>(
        '/api/auth',
        {
          email: process.env.API_EMAIL,
          password: process.env.API_PASSWORD,
          mfaCode: ''
        }
      );

      this.token = response.data.token;
      console.log('Authentication token generated successfully');
    } catch (error) {
      console.error('Failed to generate authentication token:', error);
      throw new Error('Authentication failed');
    }
  }

  // ======================================================
  // =================== API METHODS ======================
  // ======================================================

  // ---------- A. Type d’équipements ----------

  /** GET /public/webapi/maintenance/equipmenttypes */
  public async getEquipmentTypes(config?: AxiosRequestConfig): Promise<IEqType[]> {
    const { data } = await this.apiAxios.get<IEqType[]>(
      '/public/webapi/maintenance/equipmenttypes',
      config
    );
    return data;
  }

  /** POST /public/webapi/maintenance/createequipmenttypes */
  public async createEquipmentTypes<T = any>(
    payload: EquipmentTypePayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const { data } = await this.apiAxios.post<T>(
      '/public/webapi/maintenance/createequipmenttypes',
      payload,
      config
    );
    return data;
  }

  /** PUT /public/webapi/maintenance/updateequipmenttypes */
  public async updateEquipmentTypes<T = any>(
    payload: EquipmentTypePayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const { data } = await this.apiAxios.put<T>(
      '/public/webapi/maintenance/updateequipmenttypes',
      payload,
      config
    );
    return data;
  }

  /** PUT /public/webapi/maintenance/deleteequipmenttypes */
  public async deleteEquipmentTypes<T = any>(
    payload: EquipmentTypePayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const { data } = await this.apiAxios.put<T>(
      '/public/webapi/maintenance/deleteequipmenttypes',
      payload,
      config
    );
    return data;
  }

  // ---------- B. Équipements ----------

  /** GET /public/webapi/maintenance/equipments */
  public async getEquipments(config?: AxiosRequestConfig): Promise<IEq[]> {
    const { data } = await this.apiAxios.get<IEq[]>(
      '/public/webapi/maintenance/equipments',
      config
    );
    return data;
  }


  /**
   * In the web site, mandatory fields for an equipment are : 
   * - Site *
   * - Category*  id
   * - Equipment Type* id
   * 
   * Non mandatory fields ( some will end up in Custom Fields ) : 
   * Nom / ID
   * Site (I guess this one is different than the previous Site field)
   * Batiment 
   * Niveau
   * Zone 
   * Pièce / Espace
   * Date d'installation
   * Fin de la période de garantie
   * Dernière visite
   * Remarques
   * Localisation
   * Custom Fields associated with an equipment
   * For example: Site, Building, Floor, Room, etc.
   * Known CFNames : Site, Batiment, Niveau, Zone, Pièce / Espace
  */
  public async createEquipments<T = any>(
    payload: CreateEquipmentPayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const { data } = await this.apiAxios.post<T>(
      '/public/webapi/maintenance/createequipments',
      payload,
      config
    );
    return data;
  }


  public async createEquipment(
    payload: CreateEquipmentPayload,
    config?: AxiosRequestConfig
  ): Promise<ICreateEquipmentResponse> {
    const { data } = await this.apiAxios.post<ICreateEquipmentResponse>(
      `/webapi/pos/${process.env.POS_ID}/equipment`,
      payload,
      config
    );
    return data;
  }



  /** PUT /public/webapi/maintenance/updateequipments */
  public async updateEquipments<T = any>(
    payload: EquipmentPayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const { data } = await this.apiAxios.put<T>(
      '/public/webapi/maintenance/updateequipments',
      payload,
      config
    );
    return data;
  }

  /** PUT /public/webapi/maintenance/deleteequipments */
  public async deleteEquipments<T = any>(
    payload: EquipmentPayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const { data } = await this.apiAxios.put<T>(
      '/public/webapi/maintenance/deleteequipments',
      payload,
      config
    );
    return data;
  }

  // ---------- C. Catégories ----------

  /** GET /public/webapi/maintenance/allcategories */
  public async getCategories(config?: AxiosRequestConfig): Promise<IEqCategory[]> {
    const { data } = await this.apiAxios.get<IEqCategory[]>(
      '/public/webapi/maintenance/allcategories',
      config
    );
    return data;
  }

  /** POST /public/webapi/maintenance/createcategories
   *  Note: pour la création, l'ID doit être à 0 et tous les entêtes de colonnes présents
   */
  public async createCategories<T = any>(
    payload: CategoryPayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const { data } = await this.apiAxios.post<T>(
      '/public/webapi/maintenance/createcategories',
      payload,
      config
    );
    return data;
  }

  /** PUT /public/webapi/maintenance/updatecategories */
  public async updateCategories<T = any>(
    payload: CategoryPayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const { data } = await this.apiAxios.put<T>(
      '/public/webapi/maintenance/updatecategories',
      payload,
      config
    );
    return data;
  }

  /** PUT /public/webapi/maintenance/deletecategories */
  public async deleteCategories<T = any>(
    payload: CategoryPayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const { data } = await this.apiAxios.put<T>(
      '/public/webapi/maintenance/deletecategories',
      payload,
      config
    );
    return data;
  }




  public async getCustomFields(
    equipmentTypeId: number,
    config?: AxiosRequestConfig
  ): Promise<any> {
    const { data } = await this.apiAxios.get<any>(
      `/webapi/maintenance/equipmenttype/${equipmentTypeId}/customfield`,
      config
    );
    return data;
  }

}
