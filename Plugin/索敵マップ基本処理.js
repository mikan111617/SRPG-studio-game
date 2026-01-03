/*--------------------------------------------------------------------------

  索敵マップのセーブ画面に出すサムネイルのモードについて
  isSearchMapSaveDetailVisibleModeの値を変えると、索敵マップのセーブ画面のサムネイル表示を以下のように変更出来ます。
    0：索敵マップのサムネイル表示が消えます（真っ黒になります）
    1：索敵マップのサムネイル表示に敵が出なくなります（通常のマップでは表示されます）
    2：索敵マップのサムネイル表示に指定のeventback画像が出ます
       ※マップ情報のカスタムパラメータに{SaveBG:XX, isSaveBGRTP:???}を入れる必要があります。
         XXにはeventback画像のID、???にはRTPならtrue オリジナル画像ならfalseを入れます。

          [例1]RTPのeventbackの草原画像を出す場合、
               マップ情報のカスタムパラメータに{SaveBG:0, isSaveBGRTP:true}を入れます

          [例2]オリジナルのeventback画像(ID:12)を出す場合、
               マップ情報のカスタムパラメータに{SaveBG:12, isSaveBGRTP:false}を入れます


修正内容
19/07/20  戻り値ミス修正
20/06/02  索敵マップにて、自軍移動時に同盟軍と接触した場合に静止し、同盟軍移動時に自軍と接触すると静止するミスを修正
20/06/03  すり抜け処理・視界外の敵と接触した場合は経路を戻って配置する処理に対応
20/06/13  描画の高速化
20/06/14  ユニット出撃、ストック、アイテム交換などで視界範囲が変化した際に画面に反映されなかったバグを修正（高速化による影響）
20/06/14b スイッチ操作時に即座に視界に反映するよう変更（高速化による影響）
20/07/19  描画の高速化対応時にCurrentMap.getSearchState()の呼び出し処理を誤っていたバグを修正
20/09/03  特効持ちにシンボル不可.jsとの併用の為に関数を追加
20/09/11  イベント実行中に視界範囲を変更するCurrentMap.updateUnseenArea()を追加
20/10/11  フュージョン攻撃などリリース後の処理が消去のフュージョン形式の場合にリリース処理が行えないバグを修正
21/01/04  照明アイテム使用後にセーブ→ロードすると照明アイテムによる視界の広がりがクリアされるバグを修正
21/01/06  EnterResult.NOTENTERをEnterResult.NOENTER（Tが抜けている）と誤記したため処理負荷が増加していたバグを修正
21/09/12  ろーぐ操作.jsとの併用に対応
          敵の場合はisCPCheckableOutSight（視界外の地形効果確認）がtrueなら視界を全て見えるように変更（高速化）
          UnSeenMap._setTerrainSightの処理を若干高速化
21/10/02  処理を若干高速化
21/10/04  処理を若干高速化（高速化に伴いVisibleTypeXX.ENEMYMAP、ALLYMAPはfalseにした）
21/10/13  地形に対する{isSight:1,sightStart:XX,sightEnd:YY}の指定が動作しなくなっていたのを修正
22/01/20  MarshalBaseCommand._moveScreenが戻り値を返していなかったバグを修正
22/02/06b ターン開始のイベントで照明アイテムを使用した場合、行動可能になる時点で明るさが減少するバグを修正
22/04/28  エンコードをUTF8に変更
23/03/19  索敵マップのセーブ画面に出すサムネイルのモードを指定出来る設定isSearchMapSaveDetailVisibleModeを追加

■対応バージョン
　SRPG Studio Version:1.279

--------------------------------------------------------------------------*/

//-------------------------------------------------------
// 設定(外部)
//-------------------------------------------------------
var SearchStateType = {
	NOTSEARCH: 0,
	MIST: 1,
	DARK: 2
};

var ForcedWaitUnit = null;

var NowMovingUnit = null;

var UnSeenMapType = {
	PLAYERMAP: 0,
	PLAYERUNIT: 1,
	ENEMYMAP: 2,
	ENEMYUNIT: 3,
	ALLYMAP: 4,
	ALLYUNIT: 5
};

//どこの軍を画面上で確認可能にするか
var VisibleType = UnitType.PLAYER;

//プレイヤーがどの視界を確認できるか
var VisibleTypePlayer = {
	PLAYERMAP: true,
	PLAYERUNIT: true,
	ENEMYMAP: false,
	ENEMYUNIT: false,
	ALLYMAP: false,
	ALLYUNIT: true
};

//敵がどの視界を確認できるか
var VisibleTypeEnemy = {
	PLAYERMAP: true,
	PLAYERUNIT: false,
	ENEMYMAP: false,
	ENEMYUNIT: true,
	ALLYMAP: false,
	ALLYUNIT: false
};

//同盟軍がどの視界を確認できるか
var VisibleTypeAlly = {
	PLAYERMAP: true,
	PLAYERUNIT: true,
	ENEMYMAP: false,
	ENEMYUNIT: false,
	ALLYMAP: false,
	ALLYUNIT: true
};

//CPが視界外を認識できるか(デフォルト：false)
var isCPCheckableOutSight = false;

//視界外の地形効果を確認できるか(デフォルト：true)
var isCheckableOutSightTerrain = true;

//視界外チップの設定
var UnSeenChipSetting = {
	// Materialフォルダ内のフォルダ名
	FOLDER: 'UnSeen',
	// 画像ファイル名(現在未使用)
	MAPCHIP: 'UnSeenChip.png',
	//描画する際のアルファ値(デフォルト：123)
	ALPHA: 123,
	// 描画する際のカラー値
	COLOR1: 0xFFFFFF,		// 白塗りならこっち
	COLOR2: 0x000000		// 黒塗りならこっち
};




(function () {

//-------------------------------------------------------
// 設定
//-------------------------------------------------------
var isSearchMapSaveDetailVisibleMode = 1;	// 索敵MAP:ｾｰﾌﾞ画面のｻﾑﾈｲﾙ(0:非表示 1:敵が見えない 2:カスパラで指定したeventback表示)




//-------------------------------------------------------
// 以下、プログラム
//-------------------------------------------------------
	var TurnStartEventValue = 0x10000;		// ターン開始イベントで付加されたことを示す
	var UnSeenMapAnyMapDataObject = null;

	//視認不能マップオブジェクト
	var UnSeenMap = defineObject(BaseObject,
		{
			_PlayerMap: [],
			_PlayerUnit: [],
			_EnemyMap: [],
			_EnemyUnit: [],
			_AllyMap: [],
			_AllyUnit: [],
			_TotalMap: [],			// _PlayerMap、_EnemyMap、_AllyMapの結果を合成したMap
			_Simulator: null,

			initializeMapData: function (size) {
				this._PlayerMap = this._initializeArray(size);
				this._PlayerUnit = this._initializeArray(size);
				this._EnemyMap = this._initializeArray(size);
				this._EnemyUnit = this._initializeArray(size);
				this._AllyMap = this._initializeArray(size);
				this._AllyUnit = this._initializeArray(size);
				this._TotalMap = this._initializeArray(size);
				this._initializeSimulator();
			},

			createAnyMapDataObject: function () {
				var obj = {};
				
				// 照明アイテムの視界データをセーブ用領域へpush
				obj._PlayerMap = [];
				this._pushArray(obj._PlayerMap, this._PlayerMap);
				
				obj._EnemyMap = [];
				this._pushArray(obj._EnemyMap, this._EnemyMap);
				
				obj._AllyMap = [];
				this._pushArray(obj._AllyMap, this._AllyMap);
				
				return obj;
			},

			// 照明アイテムの視界データをセーブ用領域へpushする為の下位関数
			_pushArray: function (dstArr, srcArr) {
				var i;
				var count = srcArr.length;
				
				for( i = 0;i < count;i++ ){
					dstArr.push(srcArr[i])
				}
			},

			loadAnyMapDataObject: function (obj) {
				
				// セーブ用領域から照明アイテムの視界データを復帰（上書きコピー）
				this._copyArray(this._PlayerMap, obj._PlayerMap);
				this._copyArray(this._EnemyMap, obj._EnemyMap);
				this._copyArray(this._AllyMap, obj._AllyMap);
				
			},

			// セーブ用領域に退避していた照明アイテムの視界データを復帰（上書きコピー）する為の下位関数
			_copyArray: function (dstArr, srcArr) {
				var i;
				var count = srcArr.length;
				
				for( i = 0;i < count;i++ ){
					dstArr[i] = srcArr[i];
				}
			},

			setData: function (x, y, type, sightStart, sightEnd) {
				if (type === UnSeenMapType.PLAYERMAP) {
					this._setMapData(x, y, this._PlayerMap, sightStart, sightEnd);
				}

				if (type === UnSeenMapType.ENEMYMAP) {
					this._setMapData(x, y, this._EnemyMap, sightStart, sightEnd);
				}

				if (type === UnSeenMapType.ALLYMAP) {
					this._setMapData(x, y, this._AllyMap, sightStart, sightEnd);
				}
			},

			setDataTurnStartEvent: function (x, y, type, sightStart, sightEnd) {
				if (type === UnSeenMapType.PLAYERMAP) {
					this._setMapDataTurnStartEvent(x, y, this._PlayerMap, sightStart, sightEnd);
				}

				if (type === UnSeenMapType.ENEMYMAP) {
					this._setMapDataTurnStartEvent(x, y, this._EnemyMap, sightStart, sightEnd);
				}

				if (type === UnSeenMapType.ALLYMAP) {
					this._setMapDataTurnStartEvent(x, y, this._AllyMap, sightStart, sightEnd);
				}
			},

			updateData: function (type) {
				var session = root.getCurrentSession();
				var list;
				var size;

				if (session === null) {
					return;
				}

				if (type === UnSeenMapType.PLAYERMAP) {
					this._updateMapDataPlayerMap();
				}

				if (type === UnSeenMapType.PLAYERUNIT) {
					size = this._PlayerUnit.length;
					this._PlayerUnit = this._initializeArray(size);
					list = session.getPlayerList();
					this._updateMapDataPlayerUnit(list);
				}

				if (type === UnSeenMapType.ENEMYMAP) {
					this._updateMapDataEnemyMap();
				}

				if (type === UnSeenMapType.ENEMYUNIT) {
					size = this._EnemyUnit.length;
					this._EnemyUnit = this._initializeArray(size);
					list = session.getEnemyList();
					this._updateMapDataEnemyUnit(list);
				}

				if (type === UnSeenMapType.ALLYMAP) {
					this._updateMapDataAllyMap();
				}

				if (type === UnSeenMapType.ALLYUNIT) {
					size = this._AllyUnit.length;
					this._AllyUnit = this._initializeArray(size);
					list = session.getAllyList();
					this._updateMapDataAllyUnit(list);
				}
			},

			isVisible: function (index, type) {
				var data = 0;

				if (type === UnitType.PLAYER) {
					data = this._checkIsVisible(index,VisibleTypePlayer);
				}

				if (type === UnitType.ENEMY) {
					data = this._checkIsVisible(index,VisibleTypeEnemy);
				}

				if (type === UnitType.ALLY) {
					data = this._checkIsVisible(index,VisibleTypeAlly);
				}

				return data !== 0;
			},

			checkInvisibleUnit: function (x, y, type) {
				var session = root.getCurrentSession();
				var list;
				var list2;
				var result = false;

				if (session === null) {
					return result;
				}

				if (type === UnitType.PLAYER) {
					list = session.getEnemyList();
					result = this._checkInvisibleUnit(x, y, list, type);
				}

				if (type === UnitType.ENEMY) {
					list = session.getPlayerList();
					list2 = session.getAllyList();
					result = this._checkInvisibleUnit(x, y, list, type) || this._checkInvisibleUnit(x, y, list2, type);
				}

				if (type === UnitType.ALLY) {
					list = session.getEnemyList();
					result = this._checkInvisibleUnit(x, y, list, type);
				}

				return result;
			},

			_initializeArray: function (size) {
				var array = [];
				var i;

				for (i = 0; i < size; i++) {
					array[i] = 0;
				}
				return array;
			},

			_setMapData: function (x, y, array, sightStart, sightEnd) {
				var simulateArray = [];
				var simulateArrayLength;
				var chipX;
				var chipY;
				var data;
				var index;
				var j;

				this._Simulator.startSimulationRange(x, y, sightStart, sightEnd);
				simulateArray = this._Simulator.getSimulationIndexArray();
				simulateArrayLength = simulateArray.length;

				for (j = 0; j < simulateArrayLength; j++) {
					index = simulateArray[j];
					chipX = CurrentMap.getX(index);
					chipY = CurrentMap.getY(index);
					data = sightEnd+1 - (Math.abs(x - chipX) + Math.abs(y - chipY));

					array[index] += data;
				}
			},

			_setMapDataTurnStartEvent: function (x, y, array, sightStart, sightEnd) {
				var simulateArray = [];
				var simulateArrayLength;
				var chipX;
				var chipY;
				var data;
				var index;
				var j;

				this._Simulator.startSimulationRange(x, y, sightStart, sightEnd);
				simulateArray = this._Simulator.getSimulationIndexArray();
				simulateArrayLength = simulateArray.length;

				for (j = 0; j < simulateArrayLength; j++) {
					index = simulateArray[j];
					chipX = CurrentMap.getX(index);
					chipY = CurrentMap.getY(index);
					data = sightEnd+1 - (Math.abs(x - chipX) + Math.abs(y - chipY));

					array[index] += data | TurnStartEventValue;
				}
			},

			_updateMapDataPlayerMap: function () {
				this._updateMapData(this._PlayerMap);
			},

			_updateMapDataPlayerUnit: function (list) {
				this._updateUnitData(list, this._PlayerUnit);
			},

			_updateMapDataEnemyMap: function () {
				this._updateMapData(this._EnemyMap);
			},

			_updateMapDataEnemyUnit: function (list) {
				if( isCPCheckableOutSight !== true ) {
					this._updateUnitData(list, this._EnemyUnit);
				}
				// 敵の場合はisCPCheckableOutSight（視界外の地形効果確認）がtrueなら敵の視界を全て見えるようにしておく
				else {
					var i;
					var len = this._EnemyUnit.length;
					
					for (i = 0; i < len; i++) {
						this._EnemyUnit[i] = 1;
					}
				}
			},

			_updateMapDataAllyMap: function () {
				this._updateMapData(this._AllyMap);
			},

			_updateMapDataAllyUnit: function (list) {
				this._updateUnitData(list, this._AllyUnit);
			},

			_updateMapData: function (array) {
				var length = array.length;
				var data, sight;
				var i, width, height, x, y, session;

				for (i = 0; i < length; i++) {
					sight = array[i];
					// ターン開始イベントで付加された場合はTurnStartEventValueのみ消す（明るさを減らさない）
					if( sight & TurnStartEventValue ) {
						data = sight - TurnStartEventValue;
						array[i] = data;
					}
					// 通常は明るさ-1する
					else {
						data = Math.max(sight - 1, 0);
						array[i] = data;
					}
				}

				width = CurrentMap.getWidth();
				height = CurrentMap.getHeight();
				session = root.getCurrentSession();

				if (session === null) {
					return;
				}
				
				for (y = 0; y < height; y++) {
					for (x = 0; x < width; x++) {
						this._setTerrainSight(array, x, y, session);
					}
				}
			},
			
			// 追加関数（_TotalMapに_PlayerMap、_EnemyMap、_AllyMapのデータをマージする）
			makeTotalMap: function () {
				var i, data, array, length;
				var dstArr = [];
				
				// _PlayerMapのデータをコピー
				array = this._PlayerMap;
				length = array.length;
				for (i = 0; i < length; i++) {
					dstArr[i] = array[i];
				}
				
				// _EnemyMapにある光源のデータをセット
				array = this._EnemyMap;
				length = array.length;
				for (i = 0; i < length; i++) {
					data = array[i];
					if( dstArr[i] < data ) {
						dstArr[i] = data;
					}
				}
				
				// _AllyMapにある光源のデータをセット
				array = this._AllyMap;
				length = array.length;
				for (i = 0; i < length; i++) {
					data = array[i];
					if( dstArr[i] < data ) {
						dstArr[i] = data;
					}
				}
				
				this._TotalMap = dstArr;
			},
			
			_setTerrainSight: function (array, x, y, session) {
				var simulateArray = [];
				var simulateArrayLength;
				var index2;
				var terrain;
				var sightStart = 0;
				var sightEnd = 0;
				var isSight = 0;
				var i;

				terrain = session.getTerrainFromPos(x, y, true);
				isSight = this._isSightTerrain(terrain);

				if (isSight === 0) {
					return;
				}

				sightStart = this._getSightStartFromTerrain(terrain);
				sightEnd = this._getSightEndFromTerrain(terrain);

				this._Simulator.startSimulationRange(x, y, sightStart, sightEnd);
				simulateArray = this._Simulator.getSimulationIndexArray();
				simulateArrayLength = simulateArray.length;

				for (i = 0; i < simulateArrayLength; i++) {
					index2 = simulateArray[i];
					array[index2] = Math.max(array[index2], 1);
				}
			},

			_isSightTerrain: function (terrain) {
				if (terrain === null) {
					return 0;
				}

				var isSight = terrain.custom.isSight;
				if (typeof isSight !== 'number') {
					return 0;
				}

				return isSight;
			},

			_getSightStartFromTerrain : function(terrain){
				var sightStart = 0;

				if (terrain === null) {
					return 0;
				}

				if (typeof terrain.custom.sightStart === 'number') {
					sightStart = terrain.custom.sightStart;
				}

				return sightStart;
			},

			_getSightEndFromTerrain: function (terrain) {
				var sightEnd = 0;

				if (terrain === null) {
					return 0;
				}

				if (typeof terrain.custom.sightEnd === 'number') {
					sightEnd = terrain.custom.sightEnd;
				}

				return sightEnd;
			},

			_updateUnitData: function (list, array) {
				var count = list.getCount();
				var unit;
//				var aliveCheck;
//				var sortieCheck;
				var simulateArray = [];
				var simulateLength;
				var x = 0;
				var y = 0;
				var sight;
				var index = ParamGroup.getParameterIndexFromType(UnitParameter.SGT.getParameterType());
				var i;
				var j;

				for (i = 0; i < count; i++) {
					unit = list.getData(i);
					if( unit.getAliveState() !== AliveType.ALIVE ){
						continue;
					}
					if( unit.getSortieState() !== SortieType.SORTIE ){
						continue;
					}
//					aliveCheck = unit.getAliveState() === AliveType.ALIVE;
//					sortieCheck = unit.getSortieState() == SortieType.SORTIE;

//					if (!aliveCheck) {
//						continue;
//					}
//					if(!sortieCheck) {
//						continue;
//					}
//					if (unit === NowMovingUnit) {
//						x = NowMovingUnit.getMapX();
//						y = NowMovingUnit.getMapY();
//					} else {
						x = unit.getMapX();
						y = unit.getMapY();
//					}

					sight = ParamGroup.getLastValue(unit,index,  ItemControl.getEquippedWeapon(unit));

					sight = ParamGroup.getValidValue(unit, sight, index);

					this._Simulator.startSimulationRange(x, y, 0, sight);
					simulateArray = this._Simulator.getSimulationIndexArray();
					simulateLength = simulateArray.length;
					for (j = 0; j < simulateLength; j++) {
						array[simulateArray[j]] = 1;
					}
				}
			},

			_initializeSimulator: function () {
				var session = root.getCurrentSession();
				var simulator;

				if (session === null) {
					return;
				}

				simulator = session.createMapSimulator();

				simulator.disableMapUnit();
				simulator.disableTerrain();
				simulator.disableRestrictedPass();

				this._Simulator = simulator;
			},

			_checkInvisibleUnit: function (x, y, list, type) {
				var count = list.getCount();
				var unit;
				var unitX;
				var unitY;
				var sortieCheck;
				var aliveCheck;
				var check = false;
				var i;
				var index = CurrentMap.getIndex(x, y);

				for (i = 0; i < count; i++) {
					unit = list.getData(i);
					sortieCheck = unit.getSortieState() === SortieType.SORTIE;
					aliveCheck = unit.getAliveState() === AliveType.ALIVE;
					if (!sortieCheck) {
						continue;
					}
					if (!aliveCheck) {
						continue;
					}
					// 見えている場合はスキップ（見えていればすり抜けも有効）
					if( this.isVisible(index, type)) {
						continue;
					}
					
					unitX = unit.getMapX();
					unitY = unit.getMapY();
					if (unitX === x && unitY === y) {
						check = true;
						break;
					}
				}

				return check;
			},

			_checkIsVisible: function (index,VisibleType) {
				var data = 0;
				if (VisibleType.PLAYERMAP) {
//					data += this._PlayerMap[index];
					data += this._TotalMap[index];
				}

				if (VisibleType.PLAYERUNIT) {
					data += this._PlayerUnit[index];
				}

//				if (VisibleType.ENEMYMAP) {
//					data += this._EnemyMap[index];
//				}

				if (VisibleType.ENEMYUNIT) {
					data += this._EnemyUnit[index];
				}

//				if (VisibleType.ALLYMAP) {
//					data += this._AllyMap[index];
//				}

				if (VisibleType.ALLYUNIT) {
					data += this._AllyUnit[index];
				}
				return data;
			}
		}
	);

	CurrentMap._UnSeenMap = null;

	CurrentMap._SearchState = SearchStateType.NOTSEARCH;

	CurrentMap._TemporaryInvisibleUnitList = [];

	var alias1 = CurrentMap.prepareMap;
	CurrentMap.prepareMap = function () {
		alias1.call(this);

		this._nowTurn = 0;
		this._isLoad = false;

		this.checkIsSearch();

		this._DrawAreaArray = [];
	};

	CurrentMap.isVisible = function (index, type) {
		if (this._SearchState === SearchStateType.NOTSEARCH) {
			return true;
		}

		return this._UnSeenMap.isVisible(index, type);
	};

	CurrentMap.checkInvisibleUnit = function (x, y, type) {
		if (this._SearchState === SearchStateType.NOTSEARCH) {
			return false;
		}
		return this._UnSeenMap.checkInvisibleUnit(x, y, type);
	};

	CurrentMap.setUnSeenData = function (x, y, type, sightStart, sightEnd) {
		if (this._SearchState === SearchStateType.NOTSEARCH) {
			return;
		}
		this._UnSeenMap.setData(x, y, type, sightStart, sightEnd);
		this._UnSeenMap.makeTotalMap();
	};

	CurrentMap.setUnSeenDataTurnStartEvent = function (x, y, type, sightStart, sightEnd) {
		if (this._SearchState === SearchStateType.NOTSEARCH) {
			return;
		}
		this._UnSeenMap.setDataTurnStartEvent(x, y, type, sightStart, sightEnd);
		this._UnSeenMap.makeTotalMap();
	};

	CurrentMap.makeTotalMap = function () {
		if (this._SearchState === SearchStateType.NOTSEARCH) {
			return;
		}
		this._UnSeenMap.makeTotalMap();
	};

	CurrentMap.updateData = function (type) {
		if (this._SearchState === SearchStateType.NOTSEARCH) {
			return;
		}
		this._UnSeenMap.updateData(type);
	};

	CurrentMap.updateByMapChipChange = function () {
		this.updateData(UnSeenMapType.PLAYERUNIT);
		this.updateData(UnSeenMapType.PLAYERMAP);
		this.updateData(UnSeenMapType.ENEMYUNIT);
		this.updateData(UnSeenMapType.ENEMYMAP);
		this.updateData(UnSeenMapType.ALLYUNIT);
		this.updateData(UnSeenMapType.ALLYMAP);
		this.makeTotalMap();
		CurrentMap.calcurateDrawAreaArray();
	};

	CurrentMap.checkIsSearch = function () {
		var type = root.getCurrentScene();
		var session = root.getCurrentSession();
		var isSearch = SearchStateType.NOTSEARCH;
		var mapdata;
		if (session !== null) {
			if (type !== SceneType.REST) {
				mapdata = session.getCurrentMapInfo();
				if (typeof mapdata.custom.isSearch === 'number') {
					isSearch = mapdata.custom.isSearch;
				}
			}
		}

		this._SearchState = isSearch;

		if (isSearch !== SearchStateType.NOTSEARCH) {
			var size = this._width * this._height;
			this._UnSeenMap = createObject(UnSeenMap);
			this._UnSeenMap.initializeMapData(size);
			this._UnSeenMap.updateData(UnSeenMapType.PLAYERMAP);
			this._UnSeenMap.updateData(UnSeenMapType.PLAYERUNIT);
			this._UnSeenMap.updateData(UnSeenMapType.ENEMYMAP);
			this._UnSeenMap.updateData(UnSeenMapType.ENEMYUNIT);
			this._UnSeenMap.updateData(UnSeenMapType.ALLYMAP);
			this._UnSeenMap.updateData(UnSeenMapType.ALLYUNIT);

			if( UnSeenMapAnyMapDataObject != null ) {
				// 保存データの読み込み
				CurrentMap.loadAnyMapDataObject(UnSeenMapAnyMapDataObject);
				
				// 読み込み後に保存データをクリア
				UnSeenMapAnyMapDataObject = null;
				this._isLoad = true;
			}

			this._UnSeenMap.makeTotalMap();
		}
		else {
			if (this._UnSeenMap !== null) {
				delete this._UnSeenMap;
				this._UnSeenMap = null;
			}

		}
	};

	CurrentMap.getSearchState = function () {
		return this._SearchState;
	};

	CurrentMap.setSearch = function (isSearch) {
		this._SearchState = isSearch;

		if (isSearch !== SearchStateType.NOTSEARCH) {
			var size = this._width * this._height;
			this._UnSeenMap = createObject(UnSeenMap);
			this._UnSeenMap.initializeMapData(size);
			this._UnSeenMap.updateData(UnSeenMapType.PLAYERMAP);
			this._UnSeenMap.updateData(UnSeenMapType.PLAYERUNIT);
			this._UnSeenMap.updateData(UnSeenMapType.ENEMYMAP);
			this._UnSeenMap.updateData(UnSeenMapType.ENEMYUNIT);
			this._UnSeenMap.updateData(UnSeenMapType.ALLYMAP);
			this._UnSeenMap.updateData(UnSeenMapType.ALLYUNIT);
			this._UnSeenMap.makeTotalMap();
		} else {
			if (this._UnSeenMap !== null) {
				delete this._UnSeenMap;
				this._UnSeenMap = null;
			}
		}

	};

	CurrentMap.setInvisibleTemporary = function (type) {
		var session = root.getCurrentSession();
		var list;
		var array = [];
		var array2 = [];
		var count = 0;
		var i;

		if (session === null) {
			return array;
		}

		if (type !== UnitType.PLAYER) {
			list = session.getPlayerList();
			array2 = this._registInvisivleUnit(list, type);
			count = array2.length;
			for (i = 0; i < count; i++) {
				array.push(array2[i]);
			}
			array2 = [];
		}

		if (type !== UnitType.ENEMY) {
			list = session.getEnemyList();
			array2 = this._registInvisivleUnit(list, type);
			count = array2.length;
			for (i = 0; i < count; i++) {
				array.push(array2[i]);
			}
			array2 = [];
		}

		if (type !== UnitType.ALLY) {
			list = session.getAllyList();
			array2 = this._registInvisivleUnit(list, type);
			count = array2.length;
			for (i = 0; i < count; i++) {
				array.push(array2[i]);
			}
			array2 = [];
			list = session.getGuestList();
			array2 = this._registInvisivleUnit(list, type);
			count = array2.length;
			for (i = 0; i < count; i++) {
				array.push(array2[i]);
			}
			array2 = [];
		}

		return array;
	};

	CurrentMap._registInvisivleUnit = function (list, type) {
		var size = list.getCount();
		var unit;
		var x;
		var y;
		var index;
		var array = [];
		var i;

		for (i = 0; i < size; i++) {
			unit = list.getData(i);

			if (unit.getAliveState() !== AliveType.ALIVE) {
				continue;
			}
			if (unit.getSortieState() !== SortieType.SORTIE) {
				continue;
			}
			if (unit.isInvisible()) {
				continue;
			}
			x = unit.getMapX();
			y = unit.getMapY();
			index = this.getIndex(x, y);
			if (!this.isVisible(index, type)) {
				unit.setInvisible(true);
				array.push(unit);
			}
		}
		
		return array;
	};

	CurrentMap.endInvisibleTemporary = function (array) {
		var size;
		var unit;
		var i;

		size = array.length;

		for (i = 0; i < size; i++) {
			unit = array[i];
			unit.setInvisible(false);
		}

		array = [];

		return array;
	};

	// 見えている敵ユニットのリストを取得する
	CurrentMap.getVisibleEnemyList = function () {
		var session = root.getCurrentSession();
		var array = [];
		var visibleList = StructureBuilder.buildDataList();

		if (session === null) {
			return visibleList;
		}
		
		array = this._registVisivleUnitArray(session.getEnemyList(), UnitType.PLAYER);
		visibleList.setDataArray(array);
		
		return visibleList;
	};

	// 指定リスト内の見えているユニットを配列で取得する（getVisibleEnemyListの下位関数）
	CurrentMap._registVisivleUnitArray = function (list, type) {
		var size = list.getCount();
		var unit;
		var x;
		var y;
		var index;
		var array = [];
		var i;

		for (i = 0; i < size; i++) {
			unit = list.getData(i);

			if (unit.getAliveState() !== AliveType.ALIVE) {
				continue;
			}
			if (unit.getSortieState() !== SortieType.SORTIE) {
				continue;
			}
			if (unit.isInvisible()) {
				continue;
			}
			x = unit.getMapX();
			y = unit.getMapY();
			index = this.getIndex(x, y);
			if (this.isVisible(index, type)) {
				array.push(unit);
			}
		}
		
		return array;
	};

	CurrentMap.updateUnseenArea = function () {
		this.updateData(UnSeenMapType.PLAYERUNIT);
		this.updateData(UnSeenMapType.ENEMYUNIT);
		this.updateData(UnSeenMapType.ALLYUNIT);
		this.calcurateDrawAreaArray();
	}

	CurrentMap.calcurateDrawAreaArray = function () {
		var session = root.getCurrentSession();
		var index;
		var total = this.getHeight() * this.getWidth();
		var array = [];
		var unitType = VisibleType;
		var i, j;
		
		this._DrawAreaArray = [];
		
		if (session === null) {
			return;
		}
		
		// x,y座標からindex取得すると若干遅かったので直接indexで回すようにした
		// push()の方が遅いようなので代入式にした
		j = 0;
		for (i = 0; i < total; i++) {
			if (!this.isVisible(i, unitType)) {
				array[j++] = i;
			}
		}
		
		this._DrawAreaArray = array;
	};

	CurrentMap.getDrawAreaArray = function () {
		return this._DrawAreaArray;
	}

	CurrentMap.createAnyMapDataObject = function () {
		var obj = null;
		
		if (this.getSearchState() !== SearchStateType.NOTSEARCH) {
			obj = this._UnSeenMap.createAnyMapDataObject();
			obj.nowTurn = this._nowTurn;
		}
		
		return obj;
	};

	CurrentMap.loadAnyMapDataObject = function (obj) {
		this._UnSeenMap.loadAnyMapDataObject(obj);
		this._nowTurn = obj.nowTurn;
	};

	MapLayer._TemporaryInvisibleUnitList = [];
	var alias2 = MapLayer.drawUnitLayer;
	MapLayer.drawUnitLayer = function () {
		var state = CurrentMap.getSearchState();

		if (state !== SearchStateType.NOTSEARCH) {
			this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);
			this._drawSearchMap(state);
		}

		alias2.call(this);

		if (state !== SearchStateType.NOTSEARCH) {
			this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
		}
	};

	var alias2b = MapLayer.drawUnitLayerByRogue;
	MapLayer.drawUnitLayerByRogue = function () {
		var state = CurrentMap.getSearchState();

		if (state !== SearchStateType.NOTSEARCH) {
			this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);
			this._drawSearchMap(state);
		}

		alias2b.call(this);

		if (state !== SearchStateType.NOTSEARCH) {
			this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
		}
	};

	MapLayer._drawSearchMap = function (isSearch) {
		var session = root.getCurrentSession();
		var array = [];
		var color = UnSeenChipSetting.COLOR1;
		if( isSearch == SearchStateType.DARK ) {
			color = UnSeenChipSetting.COLOR2;
		}

		if (session === null) {
			return;
		}
		array = CurrentMap.getDrawAreaArray();
		root.drawFadeLight(array, color, UnSeenChipSetting.ALPHA);
	};

	MapEdit._TemporaryInvisibleUnitList = [];

	var alias3 = MapEdit._moveCursorMove;
	MapEdit._moveCursorMove = function () {
		var result;
		var state = CurrentMap.getSearchState();

		if (state !== SearchStateType.NOTSEARCH) {
			this._TemporaryInvisibleUnitList = CurrentMap.setInvisibleTemporary(VisibleType);
		}

		result = alias3.call(this);

		if (state !== SearchStateType.NOTSEARCH) {
			this._TemporaryInvisibleUnitList = CurrentMap.endInvisibleTemporary(this._TemporaryInvisibleUnitList);
		}

		return result;
	};

	var alias4 = CapsuleEvent.enterCapsuleEvent;
	CapsuleEvent.enterCapsuleEvent = function (event, isExecuteMark) {
		var result = alias4.call(this, event, isExecuteMark);

		if (CurrentMap.getSearchState() === SearchStateType.NOTSEARCH) {
			return result;
		}

		if (result !== EnterResult.NOTENTER) {
			CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
			CurrentMap.updateData(UnSeenMapType.ENEMYUNIT);
			CurrentMap.updateData(UnSeenMapType.ALLYUNIT);
		}

		return result;
	};

	var alias5 = CapsuleEvent.moveCapsuleEvent;
	CapsuleEvent.moveCapsuleEvent = function () {
		var result = alias5.call(this);

		if (CurrentMap.getSearchState() === SearchStateType.NOTSEARCH) {
			return result;
		}

		if (result === MoveResult.END) {
			CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
			CurrentMap.updateData(UnSeenMapType.ENEMYUNIT);
			CurrentMap.updateData(UnSeenMapType.ALLYUNIT);
		}

		return result;
	};

	var alias6 = SortieSetting.setSortieMark;
	SortieSetting.setSortieMark = function (index) {
		var result = alias6.call(this, index);

		CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);

		return result;
	};

	var alias7 = SetupEdit._changePos;
	SetupEdit._changePos = function (obj) {
		alias7.call(this, obj);

		CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
		if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
			CurrentMap.calcurateDrawAreaArray();
		}
	};

	var alias7b = AutoScrollFlowEntry.enterFlowEntry;
	AutoScrollFlowEntry.enterFlowEntry= function(battleSetupScene) {
		var result = alias7b.call(this, battleSetupScene);
		
		if (CurrentMap.getSearchState() === SearchStateType.NOTSEARCH) {
			return result;
		}
		CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
		CurrentMap.updateData(UnSeenMapType.ENEMYUNIT);
		CurrentMap.updateData(UnSeenMapType.ALLYUNIT);
		return result;
	};

	// フュージョンリリース処理
	var alias8 = UnitCommand.FusionRelease._getFusionIndexArray;
	UnitCommand.FusionRelease._getFusionIndexArray = function (unit) {
		var indexArray = [];
		var array = alias8.call(this, unit);
		var type = unit.getUnitType();
		var count = array.length;
		var index;
		var i;
		
		// リリースタイプが消去の場合はそのままarrayを返す（消去の場合、見えない位置へのリリースは考慮する必要が無い）
		if (this._fusionData.getFusionReleaseType() === FusionReleaseType.ERASE) {
			return array;
		}
		
		// 見えないところには、リリースできない
		for(i = 0; i < count; i++) {
			index = array[i];
			if (!CurrentMap.isVisible(index, type)) {
				continue;
			}

			indexArray.push(index);
		}

		return indexArray;
	};

	var alias9 = BattleResultScene._changeNextScene;
	BattleResultScene._changeNextScene = function() {
		CurrentMap.setSearch(SearchStateType.NOTSEARCH);

		alias9.call(this);
	};

	var alias10 = TurnChangeStart.enterTurnChangeCycle;
	TurnChangeStart.enterTurnChangeCycle= function() {
		if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
			CurrentMap.calcurateDrawAreaArray();
		}
		return alias10.call(this);
	}

	var alias11 = BattleSetupScene._completeSceneMemberData;
	BattleSetupScene._completeSceneMemberData= function() {
		if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
			CurrentMap.calcurateDrawAreaArray();
		}
		alias11.call(this);
	}

	var alias12 = OpeningEventFlowEntry._doLastAction;
	OpeningEventFlowEntry._doLastAction= function() {
		alias12.call(this);
		if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH) {
			CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
			CurrentMap.updateData(UnSeenMapType.ENEMYUNIT);
			CurrentMap.updateData(UnSeenMapType.ALLYUNIT);
			CurrentMap.calcurateDrawAreaArray();
		}
	}

	var alias13 = UnitSortieScreen.moveScreenCycle;
	UnitSortieScreen.moveScreenCycle= function() {
		var result = alias13.call(this);
		
		if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH && result !== MoveResult.CONTINUE) {
			CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
			CurrentMap.calcurateDrawAreaArray();
			MapLayer.getMarkingPanel().updateMarkingPanel();
		}
		
		return result;
	}

	var alias14 = MarshalBaseCommand._moveScreen;
	MarshalBaseCommand._moveScreen= function() {
		var result = alias14.call(this);
		
		if (CurrentMap.getSearchState() !== SearchStateType.NOTSEARCH && result !== MoveResult.CONTINUE) {
			CurrentMap.updateData(UnSeenMapType.PLAYERUNIT);
			CurrentMap.calcurateDrawAreaArray();
			MapLayer.getMarkingPanel().updateMarkingPanel();
		}
		
		return result;
	}


	// セーブ時の保存用カスタムデータ作成
	var alias15 = LoadSaveScreen._getCustomObject;
	LoadSaveScreen._getCustomObject= function() {
		var obj = alias15.call(this);
		
		// 保存データを作成
		obj.UnSeenMapAnyMapDataObject = CurrentMap.createAnyMapDataObject();
		
		return obj;
	}


	// ロード
	var alias16 = LoadSaveScreen._executeLoad;
	LoadSaveScreen._executeLoad= function() {
		var object = this._scrollbar.getObject();
		var unSeenMapAnyMapDataObject = object.custom.UnSeenMapAnyMapDataObject;
		
		// ロードファイルに独自データがあれば読み込む
		if( typeof unSeenMapAnyMapDataObject !== 'undefined' ) {
			UnSeenMapAnyMapDataObject = unSeenMapAnyMapDataObject;
		}
		
		alias16.call(this);
	}


	// 中断
if( typeof MapCommand.Interruption !== 'undefined' ) {
	var alias17 = MapCommand.Interruption._getCustomObject;
	MapCommand.Interruption._getCustomObject= function() {
		var obj = alias17.call(this);
		
		// 保存データを作成
		obj.UnSeenMapAnyMapDataObject = CurrentMap.createAnyMapDataObject();
		
		return obj;
	}
}


	// 中断からはじめる
if( typeof TitleCommand.Interruption !== 'undefined' ) {
	var alias18 = TitleCommand.Interruption.openCommand;
	TitleCommand.Interruption.openCommand= function() {
		var saveFileInfo = root.getLoadSaveManager().getInterruptionFileInfo();
		var unSeenMapAnyMapDataObject = saveFileInfo.custom.UnSeenMapAnyMapDataObject;
		
		// ロードファイルに独自データがあれば読み込み用の変数へセット
		if( typeof unSeenMapAnyMapDataObject !== 'undefined' && unSeenMapAnyMapDataObject != null ) {
			UnSeenMapAnyMapDataObject = unSeenMapAnyMapDataObject;
		}
		
		alias18.call(this);
	}
}


var alias19 = SaveFileDetailWindow._isThumbnailVisible;
SaveFileDetailWindow._isThumbnailVisible= function() {
		var mapInfo, isSearch;
		
		if( isSearchMapSaveDetailVisibleMode === 0 ) {
			mapInfo = this._saveFileInfo.getMapInfo();
			if( mapInfo != null ) {
				isSearch = mapInfo.custom.isSearch;
				
				if( typeof isSearch === 'number' && isSearch !== SearchStateType.NOTSEARCH ) {
					return false;
				}
			}
		}
		
		return alias19.call(this);
}


var alias20 = SaveFileDetailWindow._drawThumbnailMap;
SaveFileDetailWindow._drawThumbnailMap= function(x, y) {
		var mapInfo, isSearch;
		
		if( isSearchMapSaveDetailVisibleMode === 2 ) {
			mapInfo = this._saveFileInfo.getMapInfo();
			if( mapInfo != null ) {
				isSearch = mapInfo.custom.isSearch;
				
				if( typeof isSearch === 'number' && isSearch !== SearchStateType.NOTSEARCH ) {
					this._drawSearchMapBackgroundImage(x, y, mapInfo.custom.SaveBG, mapInfo.custom.isSaveBGRTP);
					return;
				}
			}
		}
		
		alias20.call(this, x, y);
}


SaveFileDetailWindow._drawSearchMapBackgroundImage= function(x, y, bgid, isRTP) {
		var cacheWidth, cacheHeight;
		var image = this._getSearchMapBackgroundImage(bgid, isRTP);
		var width = this.getWindowWidth() - (DefineControl.getWindowXPadding() * 2);
		var height = this.getWindowHeight() - (DefineControl.getWindowYPadding() * 2);
		var graphicsManager = root.getGraphicsManager();
		var alpha = this._getMapAlpha();
		
		if (image !== null) {
			cacheWidth = image.getWidth();
			cacheHeight = image.getHeight();
			
			if (this._picCache !== null) {
				if (this._picCache.isCacheAvailable()) {
					this._picCache.setAlpha(alpha);
					this._picCache.drawStretchParts(x, y, width, height, 0, 0, cacheWidth, cacheHeight);
					return;
				}
			}
			else {
				this._picCache = graphicsManager.createCacheGraphics(cacheWidth, cacheHeight);
			}
			
			graphicsManager.setRenderCache(this._picCache);
			image.draw(0, 0);
			graphicsManager.resetRenderCache();
			
			this._picCache.setAlpha(alpha);
			this._picCache.drawStretchParts(x, y, width, height, 0, 0, cacheWidth, cacheHeight);
		}
}


SaveFileDetailWindow._getSearchMapBackgroundImage= function(bgid, isRTP) {
		var list = root.getBaseData().getGraphicsResourceList(GraphicsType.EVENTBACK, isRTP);
		
		if (typeof bgid === 'undefined' || typeof isRTP === 'undefined') {
			return null;
		}
		
		return list.getDataFromId(bgid);
		if (area === null) {
			return null;
		}
}


var alias21 = SaveFileDetailWindow._drawUnitMark;
SaveFileDetailWindow._drawUnitMark= function() {
		var mapInfo, isSearch;
		var obj = this._saveFileInfo.custom;
		var colorArray = this._getMarkColor();
		
		if (typeof obj.playerArrayX !== 'undefined' && isSearchMapSaveDetailVisibleMode === 1 ) {
			mapInfo = this._saveFileInfo.getMapInfo();
			if( mapInfo != null ) {
				isSearch = mapInfo.custom.isSearch;
				
				if( typeof isSearch === 'number' && isSearch !== SearchStateType.NOTSEARCH ) {
					this._drawUnitMarkInternal(obj.playerArrayX, obj.playerArrayY, colorArray[0]);
					this._drawUnitMarkInternal(obj.allyArrayX, obj.allyArrayY, colorArray[2]);
					return;
				}
			}
		}
		
		alias21.call(this);
}


})();