-- --------------------------------------------------------
-- Servidor:                     localhost
-- Versão do servidor:           8.0.17 - MySQL Community Server - GPL
-- OS do Servidor:               Linux
-- HeidiSQL Versão:              10.2.0.5599
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;


-- Copiando estrutura do banco de dados para jeancarlo_livrame
CREATE DATABASE IF NOT EXISTS `jeancarlo_livrame` /*!40100 DEFAULT CHARACTER SET utf8 */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `jeancarlo_livrame`;

-- Copiando estrutura para procedure jeancarlo_livrame.calculo
DELIMITER //
CREATE DEFINER=`root`@`localhost` PROCEDURE `calculo`(
	IN `func` VARCHAR(32),
	IN `i` FLOAT,
	IN `cm` FLOAT,
	IN `ca` FLOAT,
	IN `pm` FLOAT,
	IN `nm` INT,
	IN `pa` FLOAT,
	IN `na` INT,
	IN `mi` FLOAT,
	IN `mf` FLOAT,
	IN `dominio` VARCHAR(256),
	IN `geoip` JSON,
	IN `naoContar` INT,
	IN `originador` VARCHAR(64),
	IN `cmpl` VARCHAR(64),
	IN `novo_semana` INT,
	IN `novo_mes` INT,
	IN `device_novo` INT,
	IN `device_id` VARCHAR(128),
	IN `resultado` JSON

























)
BEGIN
	DECLARE _T BIGINT UNSIGNED;
	DECLARE _INSERTED BIGINT UNSIGNED;
	
	SELECT C.calc_id INTO _T FROM calculos AS C
	WHERE C.calc_inativado_em = 0 AND C.i = i AND C.cm = cm AND C.ca = ca AND C.pm = pm AND C.nm = nm AND C.pa = pa AND C.na =  na AND C.mi = mi AND C.mf = mf;

	IF (((_T <= 0) OR (_T IS NULL)) AND (resultado IS NOT NULL) AND (JSON_VALID(resultado))) THEN		
		START TRANSACTION;
		
		SELECT R.res_id INTO _INSERTED FROM resultados AS R WHERE R.res_inativado_em = 0 AND R.res_sha512 = UPPER(SHA2(resultado,256));		
		
		IF (_INSERTED IS NULL) THEN
			INSERT INTO resultados(resultados.res_resultado)
			VALUES(resultado);
		
			SET _T = LAST_INSERT_ID();		
	
			IF (_T IS NULL) THEN
				ROLLBACK;
				signal sqlstate '45000' set message_text = 'Falha ao inserir resultado!';
			END IF;
			
			SELECT R.res_id INTO _INSERTED FROM resultados AS R WHERE R.res_inativado_em = 0 AND R.res_id = _T;
		END IF;				
	
		INSERT INTO calculos(
			calculos.calc_func,
			calculos.i,
			calculos.cm,
			calculos.ca,
			calculos.pm,
			calculos.nm,
			calculos.pa,
			calculos.na,
			calculos.mi,
			calculos.mf,
			calculos.calc_res
		)
		VALUES(func, i, cm, ca, pm, nm, pa, na, mi, mf, _INSERTED);
		
		SET _T = LAST_INSERT_ID();
		
		IF (_T IS NULL) THEN
			ROLLBACK;
			signal sqlstate '45000' set message_text = 'Falha ao inserir cálculo!';		
		END IF;
		
		COMMIT;	
	END IF;

	IF ((_T IS NOT NULL) AND (_T > 0)) THEN		
		IF ((naoContar IS NULL) OR (naoContar = 0)) THEN
			INSERT INTO requests(
				requests.req_origem,
				requests.req_calc,
				requests.req_originador,
				requests.req_cmpl,
				requests.req_novo_semana,
				requests.req_novo_mes,
				requests.req_device_novo,
				requests.req_device_id,
				requests.req_geoip
			)
			VALUES (dominio, _T, originador, cmpl, novo_semana, novo_mes, device_novo, getDevice(device_id, geoip), geoip);
		END IF;
				
		SELECT C.*, R.* FROM calculos AS C LEFT JOIN resultados AS R ON C.calc_res = R.res_id
		WHERE C.calc_id = _T AND C.calc_inativado_em = 0 AND R.res_inativado_em = 0;
	END IF;		
END//
DELIMITER ;

-- Copiando estrutura para tabela jeancarlo_livrame.calculos
CREATE TABLE IF NOT EXISTS `calculos` (
  `calc_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `calc_func` varchar(32) NOT NULL,
  `i` float NOT NULL,
  `cm` float NOT NULL,
  `ca` float NOT NULL,
  `pm` float NOT NULL,
  `nm` int(11) NOT NULL,
  `pa` float NOT NULL,
  `na` int(11) NOT NULL,
  `mi` float NOT NULL,
  `mf` float NOT NULL,
  `calc_res` bigint(20) unsigned NOT NULL,
  `calc_inativado_em` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `calc_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `calc_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`calc_id`),
  UNIQUE KEY `calc_func_i_cm_ca_pm_nm_pa_na_mi_mf` (`calc_func`,`i`,`cm`,`ca`,`pm`,`nm`,`pa`,`na`,`mi`,`mf`,`calc_inativado_em`),
  KEY `calc_res` (`calc_res`),
  CONSTRAINT `calc_res_resultados` FOREIGN KEY (`calc_res`) REFERENCES `resultados` (`res_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela jeancarlo_livrame.calculos_erros
CREATE TABLE IF NOT EXISTS `calculos_erros` (
  `cr_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cr_postdata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `cr_erros` longtext NOT NULL,
  `cr_identificador` varchar(64) NOT NULL,
  `cr_resolvido_em` timestamp NULL DEFAULT NULL,
  `cr_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `cr_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`cr_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela jeancarlo_livrame.devices
CREATE TABLE IF NOT EXISTS `devices` (
  `dvs_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `dvs_codigo` varchar(128) NOT NULL,
  `dvs_geoip` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `dvs_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `dvs_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`dvs_id`),
  UNIQUE KEY `dvs_codigo` (`dvs_codigo`),
  CONSTRAINT `devices_chk_1` CHECK (json_valid(`dvs_geoip`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para procedure jeancarlo_livrame.estimarfluxo
DELIMITER //
CREATE DEFINER=`root`@`localhost` PROCEDURE `estimarfluxo`(
	IN `mi` FLOAT,
	IN `mf` FLOAT,
	IN `prazo` INT,
	IN `i` FLOAT,
	IN `ip` FLOAT,
	IN `pm` FLOAT,
	IN `resultado` JSON






)
BEGIN
	DECLARE _T BIGINT UNSIGNED DEFAULT NULL;
	DECLARE _INSERTED BIGINT UNSIGNED DEFAULT NULL;
	
	SELECT C.ef_id INTO _T FROM fluxos AS C
	WHERE C.ef_inativado_em = 0 AND C.mi = mi AND C.mf = mf AND C.prazo = prazo AND C.i = i AND C.ip = ip AND C.pm = pm;

	IF (((_T <= 0) OR (_T IS NULL)) AND (resultado IS NOT NULL) AND (JSON_VALID(resultado))) THEN			
		START TRANSACTION;
		
		SELECT R.res_id INTO _INSERTED FROM resultados AS R WHERE R.res_inativado_em = 0 AND R.res_sha512 = UPPER(SHA2(resultado,256));		
		
		IF (_INSERTED IS NULL) THEN
			INSERT INTO resultados(resultados.res_resultado)
			VALUES(resultado);
		
			SET _T = LAST_INSERT_ID();		
	
			IF (_T IS NULL) THEN
				ROLLBACK;
				signal sqlstate '45000' set message_text = 'Falha ao inserir resultado!';
			END IF;
			
			SELECT R.res_id INTO _INSERTED FROM resultados AS R WHERE R.res_inativado_em = 0 AND R.res_id = _T;
		END IF;				
	
		INSERT INTO fluxos(
			fluxos.mi,
			fluxos.mf,
			fluxos.prazo,
			fluxos.i,
			fluxos.ip,
			fluxos.pm,
			fluxos.ef_res
		)
		VALUES(mi, mf, prazo, i, ip, pm, _INSERTED);
		
		SET _T = LAST_INSERT_ID();
		
		IF (_T IS NULL) THEN
			ROLLBACK;
			signal sqlstate '45000' set message_text = 'Falha ao inserir cálculo!';		
		END IF;
		
		COMMIT;	
	END IF;
	
	IF ((_T IS NOT NULL) AND (_T > 0)) THEN	
		SELECT C.*, R.* FROM fluxos AS C LEFT JOIN resultados AS R ON C.ef_res = R.res_id
		WHERE C.ef_id = _T AND R.res_inativado_em = 0 AND C.ef_inativado_em = 0;	
	END IF;		
END//
DELIMITER ;

-- Copiando estrutura para tabela jeancarlo_livrame.fluxos
CREATE TABLE IF NOT EXISTS `fluxos` (
  `ef_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `mi` float NOT NULL,
  `mf` float NOT NULL,
  `prazo` int(11) NOT NULL,
  `i` float NOT NULL,
  `ip` float NOT NULL DEFAULT '0',
  `pm` float NOT NULL,
  `ef_res` bigint(20) unsigned NOT NULL,
  `ef_inativado_em` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `ef_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ef_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`ef_id`),
  UNIQUE KEY `mi_mf_prazo_i_ip_pm` (`mi`,`mf`,`prazo`,`i`,`ip`,`pm`,`ef_inativado_em`),
  KEY `ef_res_resultados` (`ef_res`),
  CONSTRAINT `ef_res_resultados` FOREIGN KEY (`ef_res`) REFERENCES `resultados` (`res_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COMMENT='Todos os resultado obtidos com "estimarFluxo()"';

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela jeancarlo_livrame.fluxos_erros
CREATE TABLE IF NOT EXISTS `fluxos_erros` (
  `fr_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `mi` float NOT NULL,
  `mf` float NOT NULL,
  `prazo` int(11) NOT NULL,
  `i` float NOT NULL,
  `ip` float NOT NULL,
  `pm` float NOT NULL,
  `fr_identificador` varchar(64) NOT NULL,
  `fr_resolvido_em` timestamp NULL DEFAULT NULL,
  `fr_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fr_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`fr_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COMMENT='Todos os erros obtidos com "estimarFluxo()"';

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para função jeancarlo_livrame.getDevice
DELIMITER //
CREATE DEFINER=`jeancarlo`@`%` FUNCTION `getDevice`(
	`codigo` VARCHAR(128),
	`geoip` JSON
) RETURNS bigint(20) unsigned
    DETERMINISTIC
BEGIN
	DECLARE _T BIGINT UNSIGNED DEFAULT NULL;
	
	SELECT D.dvs_id INTO _T FROM devices as D WHERE D.dvs_codigo = codigo;
	
	IF ((_T IS NULL) OR (_T <= 0)) THEN
		INSERT INTO devices(
			devices.dvs_codigo, 
			devices.dvs_geoip
		)VALUES(
			codigo,
			geoip
		);
		
		SET _T = LAST_INSERT_ID();
	END IF;
	
	RETURN _T;
END//
DELIMITER ;

-- Copiando estrutura para tabela jeancarlo_livrame.likes
CREATE TABLE IF NOT EXISTS `likes` (
  `lk_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `lk_geoip` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `lk_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lk_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`lk_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela jeancarlo_livrame.requests
CREATE TABLE IF NOT EXISTS `requests` (
  `req_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `req_calc` bigint(20) unsigned NOT NULL,
  `req_origem` varchar(256) DEFAULT NULL,
  `req_originador` varchar(64) DEFAULT NULL,
  `req_cmpl` varchar(64) DEFAULT NULL,
  `req_novo_semana` int(11) DEFAULT NULL,
  `req_novo_mes` int(11) DEFAULT NULL,
  `req_device_novo` int(11) DEFAULT NULL,
  `req_device_id` bigint(20) unsigned DEFAULT NULL,
  `req_geoip` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `req_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `req_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`req_id`),
  KEY `req_calc_calculos` (`req_calc`),
  KEY `req_device_id_devices` (`req_device_id`),
  CONSTRAINT `req_calc_calculos` FOREIGN KEY (`req_calc`) REFERENCES `calculos` (`calc_id`),
  CONSTRAINT `req_device_id_devices` FOREIGN KEY (`req_device_id`) REFERENCES `devices` (`dvs_id`),
  CONSTRAINT `requests_chk_1` CHECK (json_valid(`req_geoip`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para procedure jeancarlo_livrame.resetCalculos
DELIMITER //
CREATE DEFINER=`jeancarlo`@`%` PROCEDURE `resetCalculos`()
BEGIN
	UPDATE resultados AS F SET F.res_inativado_em = CURRENT_TIMESTAMP WHERE F.res_inativado_em = 0;
	UPDATE fluxos AS F SET F.ef_inativado_em = CURRENT_TIMESTAMP WHERE F.ef_inativado_em = 0;
	UPDATE calculos AS F SET F.calc_inativado_em = CURRENT_TIMESTAMP WHERE F.calc_inativado_em = 0;
END//
DELIMITER ;

-- Copiando estrutura para tabela jeancarlo_livrame.resultados
CREATE TABLE IF NOT EXISTS `resultados` (
  `res_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `res_sha512` char(128) DEFAULT NULL,
  `res_resultado` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `res_inativado_em` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `res_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `res_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`res_id`),
  UNIQUE KEY `res_sha512_res_inativado_em` (`res_sha512`,`res_inativado_em`),
  FULLTEXT KEY `res_resultado` (`res_resultado`),
  CONSTRAINT `resultados_chk_1` CHECK (json_valid(`res_resultado`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COMMENT='Resultado de todos os calculos';

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela jeancarlo_livrame.shares
CREATE TABLE IF NOT EXISTS `shares` (
  `sh_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `sh_rede` varchar(32) NOT NULL,
  `sh_geoip` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `sh_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `sh_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`sh_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela jeancarlo_livrame.starvoto
CREATE TABLE IF NOT EXISTS `starvoto` (
  `vt_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `vt_nota` int(11) NOT NULL,
  `vt_geoip` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `vt_criado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `vt_alterado` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`vt_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para trigger jeancarlo_livrame.calculos_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `calculos_before_delete` BEFORE DELETE ON `calculos` FOR EACH ROW BEGIN
	IF (NOT CURRENT_USER() REGEXP '^root(@.+)?$') THEN
		signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
	END IF;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.calculos_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `calculos_before_insert` BEFORE INSERT ON `calculos` FOR EACH ROW BEGIN
	SET NEW.calc_func = LOWER(NEW.calc_func);	
	SET NEW.calc_inativado_em = 0;
	#SET NEW.calc_sha256 = UPPER(SHA2(NEW.calc_params,256));	
	#SET NEW.calc_result_sha256 = UPPER(SHA2(NEW.calc_result,256));

	SET NEW.calc_criado = CURRENT_TIMESTAMP;
	SET NEW.calc_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.calculos_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';
DELIMITER //
CREATE TRIGGER `calculos_before_update` BEFORE UPDATE ON `calculos` FOR EACH ROW BEGIN
	SET NEW.calc_id = OLD.calc_id;
	SET NEW.calc_func = OLD.calc_func;
	SET NEW.i = OLD.i;
	SET NEW.cm = OLD.cm;
	SET NEW.ca = OLD.ca;
	SET NEW.pm = OLD.pm;
	SET NEW.nm = OLD.nm;
	SET NEW.pa = OLD.pa;
	SET NEW.na = OLD.na;
	SET NEW.mi = OLD.mi;
	SET NEW.mf = OLD.mf;
	SET NEW.calc_res = OLD.calc_res;
	
	SET NEW.calc_criado = OLD.calc_criado;
	SET NEW.calc_alterado = CURRENT_TIMESTAMP;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.calculos_erros_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `calculos_erros_before_delete` BEFORE DELETE ON `calculos_erros` FOR EACH ROW BEGIN
	signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.calculos_erros_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `calculos_erros_before_insert` BEFORE INSERT ON `calculos_erros` FOR EACH ROW BEGIN
	SET NEW.cr_criado = CURRENT_TIMESTAMP;
	SET NEW.cr_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.calculos_erros_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `calculos_erros_before_update` BEFORE UPDATE ON `calculos_erros` FOR EACH ROW BEGIN
	SET NEW.cr_id = OLD.cr_id;
	SET NEW.cr_postdata = OLD.cr_postdata;
	SET NEW.cr_erros = OLD.cr_erros;
	SET NEW.cr_identificador = OLD.cr_identificador;			

	SET NEW.cr_criado = OLD.cr_criado;
	SET NEW.cr_alterado = CURRENT_TIMESTAMP;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.devices_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `devices_before_delete` BEFORE DELETE ON `devices` FOR EACH ROW BEGIN
	signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.devices_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `devices_before_insert` BEFORE INSERT ON `devices` FOR EACH ROW BEGIN
	SET NEW.dvs_criado = CURRENT_TIMESTAMP;
	SET NEW.dvs_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.devices_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `devices_before_update` BEFORE UPDATE ON `devices` FOR EACH ROW BEGIN
	signal sqlstate '45000' set message_text = 'Update não autorizada!';
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.fluxos_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `fluxos_before_delete` BEFORE DELETE ON `fluxos` FOR EACH ROW BEGIN
	IF (NOT CURRENT_USER() REGEXP '^root(@.+)?$') THEN
		signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
 	END IF;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.fluxos_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `fluxos_before_insert` BEFORE INSERT ON `fluxos` FOR EACH ROW BEGIN
	SET NEW.ef_inativado_em = 0;
	SET NEW.ef_criado = CURRENT_TIMESTAMP;
	SET NEW.ef_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.fluxos_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `fluxos_before_update` BEFORE UPDATE ON `fluxos` FOR EACH ROW BEGIN
	SET NEW.ef_id = OLD.ef_id;
	SET NEW.mi = OLD.mi;
	SET NEW.mf = OLD.mf;	
	SET NEW.prazo = OLD.prazo;
	SET NEW.i = OLD.i;
	SET NEW.ip = OLD.ip;
	SET NEW.pm = OLD.pm;
	SET NEW.ef_res = OLD.ef_res;
	
	SET NEW.ef_criado = OLD.ef_criado;
	SET NEW.ef_alterado = CURRENT_TIMESTAMP;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.fluxos_erros_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `fluxos_erros_before_delete` BEFORE DELETE ON `fluxos_erros` FOR EACH ROW BEGIN
	signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.fluxos_erros_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `fluxos_erros_before_insert` BEFORE INSERT ON `fluxos_erros` FOR EACH ROW BEGIN
	SET NEW.fr_criado = CURRENT_TIMESTAMP;
	SET NEW.fr_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.fluxos_erros_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `fluxos_erros_before_update` BEFORE UPDATE ON `fluxos_erros` FOR EACH ROW BEGIN
	SET NEW.fr_id = OLD.fr_id;
	SET NEW.mi = OLD.mi;
	SET NEW.mf = OLD.mf;	
	SET NEW.prazo = OLD.prazo;
	SET NEW.i = OLD.i;
	SET NEW.ip = OLD.ip;
	SET NEW.pm = OLD.pm;
	
	SET NEW.fr_criado = OLD.fr_criado;
	SET NEW.fr_alterado = CURRENT_TIMESTAMP;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.likes_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `likes_before_delete` BEFORE DELETE ON `likes` FOR EACH ROW BEGIN
	/* 5 ANOS */
	IF (UNIX_TIMESTAMP(OLD.lk_criado) > (UNIX_TIMESTAMP(CURRENT_TIMESTAMP) - (5*360*24*60*60))) THEN
		signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
	END IF;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.likes_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `likes_before_insert` BEFORE INSERT ON `likes` FOR EACH ROW BEGIN
	SET NEW.lk_criado = CURRENT_TIMESTAMP;
	SET NEW.lk_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.likes_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `likes_before_update` BEFORE UPDATE ON `likes` FOR EACH ROW BEGIN
	signal sqlstate '45000' set message_text = 'Update não autorizado!';
	SET NEW.lk_criado = OLD.lk_criado;
	SET NEW.lk_alterado = CURRENT_TIMESTAMP;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.requests_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `requests_before_delete` BEFORE DELETE ON `requests` FOR EACH ROW BEGIN
	# 5 ANOS
	IF (NOT CURRENT_USER() REGEXP '^root(@.+)?$') THEN
		IF (UNIX_TIMESTAMP(OLD.req_criado) > (UNIX_TIMESTAMP(CURRENT_TIMESTAMP) - (5*360*24*60*60))) THEN
			signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
		END IF;
	END IF;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.requests_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `requests_before_insert` BEFORE INSERT ON `requests` FOR EACH ROW BEGIN
	SET NEW.req_criado = CURRENT_TIMESTAMP;
	SET NEW.req_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.requests_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `requests_before_update` BEFORE UPDATE ON `requests` FOR EACH ROW BEGIN
	signal sqlstate '45000' set message_text = 'Update não autorizado!';
	SET NEW.req_criado = OLD.req_criado;
	SET NEW.req_alterado = CURRENT_TIMESTAMP;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.resultados_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `resultados_before_delete` BEFORE DELETE ON `resultados` FOR EACH ROW BEGIN
	IF (NOT CURRENT_USER() REGEXP '^root(@.+)?$') THEN
		signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
	END IF;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.resultados_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `resultados_before_insert` BEFORE INSERT ON `resultados` FOR EACH ROW BEGIN
	SET NEW.res_sha512 = UPPER(SHA2(NEW.res_resultado,256));
	SET NEW.res_inativado_em = 0;
	SET NEW.res_criado = CURRENT_TIMESTAMP; 
	SET NEW.res_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.resultados_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `resultados_before_update` BEFORE UPDATE ON `resultados` FOR EACH ROW BEGIN
	SET NEW.res_id = OLD.res_id;
	SET NEW.res_sha512 = OLD.res_sha512;
	SET NEW.res_resultado = OLD.res_resultado;	
	
	SET NEW.res_criado = OLD.res_criado;
	SET NEW.res_alterado = CURRENT_TIMESTAMP;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.shares_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `shares_before_delete` BEFORE DELETE ON `shares` FOR EACH ROW BEGIN
	IF (CURRENT_USER() != 'root') THEN
		signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
	END IF;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.shares_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `shares_before_insert` BEFORE INSERT ON `shares` FOR EACH ROW BEGIN
	SET NEW.sh_criado = CURRENT_TIMESTAMP;
	SET NEW.sh_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.shares_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `shares_before_update` BEFORE UPDATE ON `shares` FOR EACH ROW BEGIN
	signal sqlstate '45000' set message_text = 'Update não autorizado!';
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.starvoto_before_delete
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `starvoto_before_delete` BEFORE DELETE ON `starvoto` FOR EACH ROW BEGIN
	IF (CURRENT_USER() != 'root') THEN
		signal sqlstate '45000' set message_text = 'Deleção não autorizada!';
	END IF;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.starvoto_before_insert
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `starvoto_before_insert` BEFORE INSERT ON `starvoto` FOR EACH ROW BEGIN
	SET NEW.vt_criado = CURRENT_TIMESTAMP;
	SET NEW.vt_alterado = NULL;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger jeancarlo_livrame.starvoto_before_update
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
DELIMITER //
CREATE TRIGGER `starvoto_before_update` BEFORE UPDATE ON `starvoto` FOR EACH ROW BEGIN
	signal sqlstate '45000' set message_text = 'Update não autorizado!';
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IF(@OLD_FOREIGN_KEY_CHECKS IS NULL, 1, @OLD_FOREIGN_KEY_CHECKS) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
