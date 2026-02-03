/*
 * Copyright 2021 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Free Software license Agreement ("Agreement")
 * carefully.
 *
 * This Agreement is a legally binding contract between
 * the Licensee (as defined below) and SpinalCom that
 * sets forth the terms and conditions that govern your
 * use of the Program. By installing and/or using the
 * Program, you agree to abide by all the terms and
 * conditions stated or referenced herein.
 *
 * If you do not agree to abide by these terms and
 * conditions, do not demonstrate your acceptance and do
 * not install or use the Program.
 * You should have received a copy of the license along
 * with this file. If not, see
 * <http://resources.spinalcom.com/licenses.pdf>.
 */

import moment = require('moment');
import {
  SpinalContext,
  SpinalGraph,
  SpinalGraphService,
  SpinalNode,
  SpinalNodeRef,
  SPINAL_RELATION_PTR_LST_TYPE,
} from 'spinal-env-viewer-graph-service';

import type OrganConfigModel from '../../model/OrganConfigModel';

import serviceDocumentation, {
  attributeService,
} from 'spinal-env-viewer-plugin-documentation-service';
import { ClientApi } from '../../services/client/ClientAuth';

import { SpinalAttribute } from 'spinal-models-documentation';

import { IEqCategory } from '../../interfaces/api/IEqCategory';
import { IEqType } from '../../interfaces/api/IEqType';
import { IEq } from '../../interfaces/api/IEq';
import { CreateEquipmentPayload } from '../../interfaces/api/ICreateEquipmentPayload';

import groupManagerService from 'spinal-env-viewer-plugin-group-manager-service';
import { EQUIPMENT_GROUP_MAPPINGS, getMappingByEquipmentGroup } from '../../utils/groupMappings';
import { buildCustomFieldResolver } from '../../utils/buildCustomFieldResolver';

/**
 * Main purpose of this class is to pull data from client.
 *
 * @export
 * @class SyncRunPull
 */
export class SyncRunPullApi {
  graph: SpinalGraph<any>;
  config: OrganConfigModel;
  interval: number;
  running: boolean;

  private apiClient: ClientApi;


  // Contexts spinal
  //typologyContext: SpinalContext<any>;
  spatialContext: SpinalContext<any>;
  equipmentContext: SpinalContext<any>;

  equipmentCategory: SpinalNode<any>;
  equipmentGroups: SpinalNode<any>[];



  clientEqCategories: IEqCategory[] = [];
  clientEqTypes: IEqType[] = [];

  equipmentTypeCustomFieldsMap: Map<number, any> = new Map();




  constructor(graph: SpinalGraph<any>, config: OrganConfigModel) {
    this.graph = graph;
    this.config = config;
    this.running = false;
    this.apiClient = ClientApi.getInstance();
  }

  private waitFct(nb: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(
        () => {
          resolve();
        },
        nb >= 0 ? nb : 0
      );
    });
  }

  async getContextByName(name: string): Promise<SpinalContext<any>> {
    const contexts = await this.graph.getChildren();
    for (const context of contexts) {
      if (context.info.name.get() === name) {
        // @ts-ignore
        SpinalGraphService._addNode(context);
        return context;
      }
    }
    throw new Error(`Context with name ${name} Not found`);
  }

  async initRequiredNodes(): Promise<void> {
    this.spatialContext = await this.getContextByName('spatial');
    // this.typologyContext = await this.getContextByName(process.env.TYPOLOGY_CONTEXT_NAME);
    this.equipmentContext = await this.getContextByName(
      process.env.EQUIPMENT_CONTEXT_NAME
    );

    const equipmentCategories = await this.equipmentContext.getChildren('hasCategory');
    this.equipmentCategory = equipmentCategories.find(
      (cat) => cat.getName().get() === process.env.EQUIPMENT_CATEGORY_NAME
    );

    if (!this.equipmentCategory) {
      throw new Error(
        `Equipment category with name ${process.env.EQUIPMENT_CATEGORY_NAME} not found`
      );
    }

    this.equipmentGroups = await this.equipmentCategory.getChildren(
      'hasGroup'
    );

    const equipmentGroupsFilterOut = process.env.EQUIPMENT_GROUPS_FILTER_OUT.split(',');
    this.equipmentGroups = this.equipmentGroups.filter(
      (group) => !equipmentGroupsFilterOut.includes(group.getName().get())
    );




    SpinalGraphService._addNode(this.spatialContext);
    SpinalGraphService._addNode(this.equipmentContext);
    SpinalGraphService._addNode(this.equipmentCategory);
    this.equipmentGroups.forEach((group) => {
      SpinalGraphService._addNode(group);
    });

  }

  async resolveEquipmentLocation(
    equipmentNode: SpinalNode<any>
  ): Promise<any> {
    const location = {
      building: '',
      floor: '',
      room: ''
    }

    const [room] = await equipmentNode.getParentsInContext(this.spatialContext, 'hasBimObject');
    if (!room) return undefined;
    location.room = room.getName().get();

    const [floor] = await room.getParentsInContext(this.spatialContext, 'hasGeographicRoom');
    if (!floor) return undefined;
    location.floor = floor.getName().get();

    const [building] = await floor.getParentsInContext(this.spatialContext, 'hasGeographicFloor');
    if (!building) return undefined;
    location.building = building.getName().get();

    return location;
  }



  async syncEquipmentsToClient(): Promise<void> {
    for (const eqGroupNode of this.equipmentGroups) {
      const eqGroupName = eqGroupNode.getName().get();
      const mapInfo = getMappingByEquipmentGroup(eqGroupName);
      if (!mapInfo) {
        console.warn(`No mapping found for equipment group: ${eqGroupName}, skipping...`);
        continue;
      }
      const customFields = this.equipmentTypeCustomFieldsMap.get(mapInfo.type.id)!._embedded.Items; // the fields are type dependant
      if (!customFields) {
        console.warn(`No custom fields found for equipment type: ${mapInfo.type.label}, skipping...`);
        continue;
      }
      const customFieldResolver = buildCustomFieldResolver(customFields);


      console.log(`Syncing equipments for group: ${eqGroupName}`);

      const equipments = await eqGroupNode.getChildren('groupHasBIMObject');

      for (const equipmentNode of equipments) {

        //SpinalGraphService._addNode(equipmentNode);
        const attributes = await attributeService.getAttributesByCategory(equipmentNode, 'Synergee');
        if (attributes.length > 0) continue;

        const location = await this.resolveEquipmentLocation(equipmentNode);
        if (!location) {
          console.warn(`Could not resolve location for equipment: ${equipmentNode.getName().get()}, skipping...`);
          continue;
        }
        const payload: CreateEquipmentPayload = {
          POSID: Number(process.env.POS_ID),
          EquipmentCategoryID: mapInfo.category.id,
          EquipmentTypeID: mapInfo.type.id,

          CustomFieldValues: [
            {
              CustomFieldID: customFieldResolver.byCode.get('SerialNumber')!.ID,
              Value: equipmentNode.getName().get(),
            },
            {
              CustomFieldID: customFieldResolver.byName.get('Site')!.ID,
              Value: process.env.SITE_NAME,
            },
            {
              CustomFieldID: customFieldResolver.byName.get('Batiment')!.ID,
              Value: location.building,
            },
            {
              CustomFieldID: customFieldResolver.byName.get('Niveau')!.ID,
              Value: location.floor,
            },
            {
              CustomFieldID: customFieldResolver.byName.get('Pièce / Espace')!.ID,
              Value: location.room,
            },

          ],

          Documents: [],
          POS: {},
          EquipmentType: {},
          PreferredProviders: [],
          WorkOrders: [],
        };

        // console.log('payload', payload);
        const response = await this.apiClient.createEquipment(payload);
        attributeService.createOrUpdateAttrsAndCategories(
          equipmentNode,
          'Synergee',
          {
            "ID": String(response.ID),
            "EquipmentCategoryID": String(response.EquipmentType.EquipmentCategoryID),
            "EquipmentTypeID": String(response.EquipmentTypeID),
            "Name": response.EquipmentType.Name

          }
        );

      }
    }

  }


  async initCustomFields(): Promise<void> {
    for (const mapInfo of EQUIPMENT_GROUP_MAPPINGS) {
      const customFields = await this.apiClient.getCustomFields(mapInfo.type.id);
      console.log(`Custom fields for type ${mapInfo.type.label}:`, customFields);
      if (!this.equipmentTypeCustomFieldsMap.has(mapInfo.type.id)) {
        this.equipmentTypeCustomFieldsMap.set(mapInfo.type.id, customFields);
      }
    }
  }


  async init(): Promise<void> {
    console.log('Initiating SyncRunPull');
    try {


      await this.initRequiredNodes();
      console.log('Required nodes initialized');

      await this.initCustomFields();
      console.log('Custom fields by type initialized');
      // this.clientEqCategories = await this.apiClient.getCategories();
      // console.log(
      //   `Fetched ${this.clientEqCategories.length} categories from the client API`
      // );

      // this.clientEqTypes = await this.apiClient.getEquipmentTypes();
      // console.log(
      //   `Fetched ${this.clientEqTypes.length} equipment types from the client API`
      // );

      await this.syncEquipmentsToClient();


      this.config.lastSync.set(Date.now());
      console.log('Init DONE !');

    } catch (e) {
      console.error(e);
    }
  }

  async run(): Promise<void> {
    console.log('Starting run...');
    this.running = true;
    const timeout = parseInt(process.env.PULL_INTERVAL);
    await this.waitFct(timeout);
    while (true) {
      if (!this.running) break;
      const before = Date.now();
      try {
        console.log('Run...');


        console.log('... Run finished !');
        this.config.lastSync.set(Date.now());
      } catch (e) {
        console.error(e);
        await this.waitFct(1000 * 60);
      } finally {
        const delta = Date.now() - before;
        const timeout = parseInt(process.env.PULL_INTERVAL) - delta;
        await this.waitFct(timeout);
      }
    }
  }

  stop(): void {
    this.running = false;
  }
}
export default SyncRunPullApi;
