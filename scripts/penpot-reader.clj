;; Local Penpot 2.20. Use Penpot's own decoder with a single read-only connection.
(require '[app.common.json :as json] '[app.config :as cf] '[app.db :as db]
         '[app.binfile.common :as files] '[app.binfile.v3 :as v3] '[integrant.core :as ig])
(def source (json/decode (read-line) :key-fn keyword))
(def id (parse-uuid (:file source)))
(def page (parse-uuid (:page source)))
(def pool (ig/init-key ::db/pool
            {::db/uri (cf/get :database-uri) ::db/username (cf/get :database-username)
             ::db/password (cf/get :database-password) ::db/read-only true
             :app.metrics/metrics (ig/init-key :app.metrics/metrics {:default {}}) ::db/min-size 1 ::db/max-size 1}))
;; Only send known identifiers and measurements. Penpot stores flex children back to front.
(defn layout-data [f]
  (let [ids (update-vals (:bindings source) parse-uuid)
        objects (get-in f [:data :pages-index (:layout ids) :objects])
        shape #(get objects (ids %))
        by-id (into {} (map (fn [[k id]] [id (name k)]) ids))
        slots (fn [key dir]
                (let [frame (shape key)
                      order (:layout-flex-dir frame)
                      reversed (keyword (str (name dir) "-reverse"))
                      children (:shapes frame)]
                  (when (and (= :flex (:layout frame))
                             (or (= order dir) (= order reversed))
                             (not (:hidden frame)))
                    (mapv (fn [id] {:slot (by-id id)
                                    :hidden (boolean (:hidden (objects id)))})
                          (if (= order dir) (reverse children) children)))))]
    {:rail (:width (shape :rail)) :header (:height (shape :header))
     :directory (:width (shape :directory)) :profile (:width (shape :profile))
     :nav-gap (get-in (shape :nav) [:layout-gap :row-gap])
     :tools-gap (get-in (shape :tools) [:layout-gap :column-gap])
     :groups-gap (get-in (shape :groups) [:layout-gap :row-gap])
     :body (slots :body :row) :nav (slots :nav :column) :groups (slots :groups :column) :tools (slots :tools :row)}))
;; Only geometry, known slots and colors leave the reader. Never emit instance data.
(def mc (:member source))
(def preview-id (some-> mc :preview parse-uuid))
(defn version [library preview]
  (cond-> [(:vern library) (:revn library)] preview (conj (:vern preview) (:revn preview))))
(defn member-data [objects]
  (let [find-shape #(get objects (parse-uuid %))
        card (find-shape (:card mc))
        fill #(get-in % [:fills 0 :fill-color])
        stroke #(get-in % [:strokes 0 :stroke-color])
        group? (fn [g ids]
                 (and (:id g) (not (:hidden g)) (= (:id card) (:parent-id g))
                      (every? #(some #{(:id (find-shape %))} (:shapes g)) ids)))
        offset (fn [g k] (when (and (k g) (k card)) (- (k g) (k card))))]
    {:width (:width card) :height (:height card) :radius (:r1 card)
     :valid (and (not (:hidden card)) (= 15 (count (:shapes card))))
     :background (fill card) :border (stroke (find-shape (:outline mc)))
     :shelf (:width (find-shape (:shelf mc))) :avatar (:width (find-shape (:avatar mc)))
     :header (some-> (find-shape (:cover mc)) :height inc)
     :rows (update-vals (:rows mc)
             (fn [[group & children]]
               (let [g (find-shape group) [glyph label port bg] (map find-shape children)
                     text (get-in label [:content :children 0 :children 0 :children 0])]
                 {:y (offset g :y) :height (:height g)
                  :valid (and (group? g children) (not-any? :hidden [label port bg]))
                  :icon (not (:hidden glyph)) :tone (stroke port) :symbol (:width bg)
                  :label-left (offset label :x) :label-width (:width label)
                  :ink (or (fill text) (fill label)) :font (some-> text :font-size str parse-double)
                  :socket (:width port)})))
     :actions (update-vals (:actions mc)
                (fn [[group rect]]
                  (let [g (find-shape group) bg (find-shape rect)]
                    {:x (offset g :x) :y (offset g :y) :valid (group? g [rect])
                     :size (:width bg) :radius (:r1 bg) :fill (fill bg)
                     :opacity (get-in bg [:fills 0 :fill-opacity])})))}))
(defn preview-data [f]
  (let [os (get-in f [:data :pages-index (parse-uuid (:screen mc)) :objects])
        root (get os (parse-uuid (:board mc)))
        refs (into {} (keep (fn [s] (when-let [id (:shape-ref s)] [id s])))
                   (tree-seq #(seq (:shapes %)) #(map (partial get os) (:shapes %)) root))]
    (member-data refs)))
(defn read-design []
  (let [f (files/get-file {::db/pool pool} id :realize? true :read-only? true)
        preview (when mc (files/get-file {::db/pool pool} preview-id :realize? true :read-only? true))
        shapes (get-in f [:data :pages-index page :objects])]
    (when-not (and shapes (or (nil? preview) (= (:project-id preview) (:project-id f))) (= (:project source) (str (:project-id f))))
      (throw (ex-info "Wrong design source" {})))
    {:version (version f preview)
     :member (when mc (member-data (get-in f [:data :pages-index (parse-uuid (:page mc)) :objects])))
     :screen (when preview (preview-data preview))
     :layout (layout-data f)
     :tokens (v3/encode-tokens-lib (get-in f [:data :tokens-lib]))
     :styles (update-vals (:shapes source)
               (fn [key]
                 ;; A layer may live on a different page of this same shared file.
                 (let [s (if (map? key)
                           (get-in f [:data :pages-index (parse-uuid (:page key)) :objects (parse-uuid (:id key))])
                           (get shapes (parse-uuid key)))
                       fill (first (:fills s))]
                   {:radius (mapv #(get s %) [:r1 :r2 :r3 :r4])
                    :token (get-in s [:applied-tokens :fill])
                    :color (:fill-color fill)
                    :opacity (:fill-opacity fill)})))}))
(try
  ;; The caller owns stdin. Disconnecting stops the reader even after a host restart.
  (loop [previous nil]
    (when (read-line)
      (let [row (db/get-by-id pool :file id {:columns [:revn :vern]})
            version (version row (when mc (db/get-by-id pool :file preview-id {:columns [:revn :vern]})))
            result (if (= previous version) {:version version} (read-design))]
        (println (str "PENPOT " (json/encode result :key-fn json/write-camel-key)))
        (flush)
        (recur (:version result)))))
  (finally (ig/halt-key! ::db/pool pool)))
