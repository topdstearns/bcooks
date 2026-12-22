import { defineConfig, defineCollection, fields } from 'v0-cms/config';
import { z } from 'zod';
export default defineConfig({collections:{plates:defineCollection({label:'Portfolio photographs',body:false,schema:z.object({title:z.string(),image:fields.image(),alt:z.string(),order:z.number()})}),profile:defineCollection({label:'Chef biography',body:false,schema:z.object({title:z.string(),description:fields.textarea(),experience:z.string()})})}});
